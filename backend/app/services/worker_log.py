"""Celery Worker / Beat 日志采集（Redis Stream）与后台查询服务。"""

from __future__ import annotations

from datetime import datetime, timezone
import logging
import os
import sys
import traceback
from typing import Any, Optional

try:
    from celery import current_task
except ImportError:  # pragma: no cover
    current_task = None
import redis as sync_redis
from redis.asyncio import Redis as AsyncRedis
from redis.exceptions import RedisError

WORKER_LOG_STREAM_KEY = "smart:worker:logs"
WORKER_LOG_MAXLEN = 3000
MAX_MESSAGE_CHARS = 2000
MAX_EXC_CHARS = 4000

# 高频调度/框架噪音：在 Celery 启动完成后统一压低至 WARNING，仅保留业务 INFO 与所有 WARNING/ERROR
NOISY_CELERY_LOGGERS = (
    "celery.worker.strategy",
    "celery.app.trace",
    "celery.beat",
    "httpx",
    "httpcore",
)

VALID_LEVELS = {"DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"}
VALID_SOURCES = {"worker", "beat"}


def detect_celery_source() -> str:
    """根据进程命令行参数区分 worker 与 beat。"""
    args = [arg.lower() for arg in sys.argv[1:]]
    if "beat" in args:
        return "beat"
    return "worker"


class RedisStreamLogHandler(logging.Handler):
    """将 Celery 进程内的日志异步友好的写入 Redis Stream（带 fork PID 隔离）。"""

    def __init__(
        self,
        redis_url: str,
        *,
        source: Optional[str] = None,
        stream_key: str = WORKER_LOG_STREAM_KEY,
        maxlen: int = WORKER_LOG_MAXLEN,
        level: int = logging.INFO,
    ) -> None:
        super().__init__(level=level)
        self._redis_url = redis_url
        self._source = source or detect_celery_source()
        self._stream_key = stream_key
        self._maxlen = maxlen
        self._client: Optional[sync_redis.Redis] = None
        self._pid: Optional[int] = None

    def _get_client(self) -> sync_redis.Redis:
        pid = os.getpid()
        if self._client is None or self._pid != pid:
            self._client = sync_redis.Redis.from_url(
                self._redis_url,
                socket_connect_timeout=0.3,
                socket_timeout=0.3,
                decode_responses=True,
            )
            self._pid = pid
        return self._client

    def emit(self, record: logging.LogRecord) -> None:
        # 避免 redis 客户端自身或底层连接池日志触发递归
        if record.name.startswith("redis"):
            return
        try:
            message = record.getMessage()
            if len(message) > MAX_MESSAGE_CHARS:
                message = message[:MAX_MESSAGE_CHARS] + "…"

            exc_text = ""
            if record.exc_info and record.exc_info[0] is not None:
                exc_text = "".join(traceback.format_exception(*record.exc_info)).strip()
            elif record.exc_text:
                exc_text = str(record.exc_text).strip()
            if len(exc_text) > MAX_EXC_CHARS:
                exc_text = exc_text[:MAX_EXC_CHARS] + "\n…(truncated)"

            task_name = ""
            try:
                if current_task and getattr(current_task, "name", None):
                    task_name = str(current_task.name)
            except Exception:
                task_name = ""

            fields: dict[str, str] = {
                "ts": datetime.fromtimestamp(record.created, tz=timezone.utc).isoformat(),
                "level": record.levelname,
                "source": self._source,
                "logger": record.name,
                "task": task_name,
                "pid": str(record.process or os.getpid()),
                "message": message,
            }
            if exc_text:
                fields["exc"] = exc_text

            self._get_client().xadd(
                self._stream_key,
                fields,
                maxlen=self._maxlen,
                approximate=True,
            )
        except Exception:
            # 日志上报失败绝不能影响 Celery 业务任务执行
            return


def silence_noisy_celery_loggers() -> None:
    """将高频轮询调度与 HTTP 客户端 INFO 噪音统一压低到 WARNING。"""
    for name in NOISY_CELERY_LOGGERS:
        logging.getLogger(name).setLevel(logging.WARNING)


def attach_redis_log_handler(redis_url: str, *, source: Optional[str] = None) -> None:
    """在根 logger 上幂等挂载 RedisStreamLogHandler 并降噪。"""
    silence_noisy_celery_loggers()
    if not redis_url:
        return
    root = logging.getLogger()
    if any(isinstance(h, RedisStreamLogHandler) for h in root.handlers):
        return
    root.addHandler(RedisStreamLogHandler(redis_url, source=source, level=logging.INFO))


async def list_worker_logs(
    cache: Optional[AsyncRedis],
    *,
    level: Optional[str] = None,
    source: Optional[str] = None,
    q: Optional[str] = None,
    limit: int = 100,
) -> dict[str, Any]:
    """从 Redis Stream 倒序读取最近的 Worker / Beat 日志并支持内存过滤。"""
    if cache is None:
        return {
            "items": [],
            "total_buffered": 0,
            "redis_available": False,
        }

    norm_level = level.strip().upper() if level else None
    if norm_level and norm_level not in VALID_LEVELS:
        norm_level = None

    norm_source = source.strip().lower() if source else None
    if norm_source and norm_source not in VALID_SOURCES:
        norm_source = None

    keyword = q.strip().lower() if q else None
    has_filter = bool(norm_level or norm_source or keyword)
    scan_count = WORKER_LOG_MAXLEN if has_filter else limit

    try:
        total_buffered = int(await cache.xlen(WORKER_LOG_STREAM_KEY))
        raw_entries = await cache.xrevrange(
            WORKER_LOG_STREAM_KEY,
            max="+",
            min="-",
            count=scan_count,
        )
    except RedisError:
        return {
            "items": [],
            "total_buffered": 0,
            "redis_available": False,
        }

    items: list[dict[str, Any]] = []
    for entry_id, fields in raw_entries:
        entry_level = str(fields.get("level", "INFO")).upper()
        entry_source = str(fields.get("source", "worker")).lower()
        entry_logger = str(fields.get("logger", ""))
        entry_task = str(fields.get("task", ""))
        entry_msg = str(fields.get("message", ""))
        entry_exc = str(fields.get("exc", ""))

        if norm_level:
            if norm_level == "WARNING" and entry_level not in ("WARNING", "ERROR", "CRITICAL"):
                continue
            elif norm_level == "ERROR" and entry_level not in ("ERROR", "CRITICAL"):
                continue
            elif norm_level not in ("WARNING", "ERROR") and entry_level != norm_level:
                continue

        if norm_source and entry_source != norm_source:
            continue

        if keyword:
            haystack = f"{entry_task} {entry_logger} {entry_msg} {entry_exc}".lower()
            if keyword not in haystack:
                continue

        items.append(
            {
                "id": entry_id,
                "ts": fields.get("ts") or "",
                "level": entry_level,
                "source": entry_source,
                "logger": entry_logger,
                "task": entry_task or None,
                "pid": fields.get("pid") or None,
                "message": entry_msg,
                "exc": entry_exc or None,
            }
        )
        if len(items) >= limit:
            break

    return {
        "items": items,
        "total_buffered": total_buffered,
        "redis_available": True,
    }
