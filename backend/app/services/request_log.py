"""API 请求日志异步批量持久化、脱敏详情查询、按时间倒序分页检索与过期自动清理。"""

import asyncio
import json
import logging
from datetime import UTC, datetime, timedelta
from math import ceil
from typing import Any, Optional

try:
    import orjson
except ImportError:  # pragma: no cover - fallback when orjson is not installed
    orjson = None  # type: ignore[assignment]

from fastapi import HTTPException
from sqlalchemy import delete, func, select, tuple_
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.models import RequestLog

logger = logging.getLogger(__name__)

MAX_REQUEST_BODY_CHARS = 65536
_MAX_SANITIZE_DEPTH = 20
_SENSITIVE_KEY_TOKENS = (
    "password",
    "passwd",
    "pwd",
    "secret",
    "token",
    "private_key",
    "authorization",
    "cookie",
)


def _is_sensitive_key(key: Any) -> bool:
    lowered = str(key).lower()
    return any(token in lowered for token in _SENSITIVE_KEY_TOKENS)


def _sanitize_value(value: Any, *, depth: int = 0) -> Any:
    """递归脱敏请求体中的敏感字段（密码、令牌、密钥等），保留其余业务内容便于排障。"""
    if depth >= _MAX_SANITIZE_DEPTH:
        return value
    if isinstance(value, dict):
        return {
            k: ("***" if _is_sensitive_key(k) else _sanitize_value(v, depth=depth + 1))
            for k, v in value.items()
        }
    if isinstance(value, list):
        return [_sanitize_value(item, depth=depth + 1) for item in value]
    return value


def serialize_request_body(payload: Any, *, max_chars: int = MAX_REQUEST_BODY_CHARS) -> Optional[str]:
    """将请求体脱敏并序列化为文本，超出上限时截断并附带提示。"""
    if payload is None:
        return None
    if isinstance(payload, (dict, list)):
        sanitized = _sanitize_value(payload)
        if orjson is not None:
            try:
                text = orjson.dumps(sanitized).decode("utf-8")
            except (TypeError, ValueError):
                text = json.dumps(sanitized, ensure_ascii=False, separators=(",", ":"), default=str)
        else:
            text = json.dumps(sanitized, ensure_ascii=False, separators=(",", ":"))
    elif isinstance(payload, (bytes, bytearray)):
        if not payload:
            return None
        text = payload[: max_chars + 1].decode("utf-8", errors="replace")
    else:
        text = str(payload)
    if not text:
        return None
    if len(text) > max_chars:
        return f"{text[:max_chars]}\n... [truncated, original {len(text)} chars]"
    return text


def _build_request_log(
    *,
    method: str,
    path: str,
    query_string: Optional[str],
    source: Optional[str],
    status_code: int,
    duration_ms: float,
    request_bytes: int,
    client_ip: Optional[str],
    imei: Optional[str],
    error_code: Optional[str],
    request_body: Any = None,
) -> RequestLog:
    return RequestLog(
        method=method,
        path=path,
        query_string=query_string[:500] if query_string else None,
        source=source,
        status_code=status_code,
        duration_ms=round(duration_ms, 2),
        request_bytes=max(0, request_bytes),
        client_ip=client_ip,
        imei=imei[:32] if imei else None,
        error_code=error_code[:120] if error_code else None,
        request_body=serialize_request_body(request_body),
    )


class RequestLogBuffer:
    """进程内异步批量日志缓冲器：请求响应不阻塞写库，后台按批次聚合落库。"""

    def __init__(
        self,
        sessions: async_sessionmaker[AsyncSession],
        *,
        max_queue_size: int = 10000,
        batch_size: int = 100,
        flush_interval: float = 0.5,
    ):
        self._sessions = sessions
        self._queue: asyncio.Queue[dict[str, Any]] = asyncio.Queue(maxsize=max_queue_size)
        self._batch_size = batch_size
        self._flush_interval = flush_interval
        self._flush_lock = asyncio.Lock()
        self._task: Optional[asyncio.Task] = None
        self._stopped = False

    def start(self) -> None:
        if self._task is None or self._task.done():
            self._stopped = False
            self._task = asyncio.create_task(self._run(), name="request-log-writer")

    def enqueue(self, **kwargs) -> None:
        """非阻塞入队原始参数（脱敏与 JSON 序列化推迟至后台线程，避免阻塞 HTTP 响应热路径）。"""
        if self._stopped:
            return
        try:
            self._queue.put_nowait(kwargs)
        except asyncio.QueueFull:
            logger.warning("请求审计日志队列已满，丢弃日志 path=%s", kwargs.get("path"))

    @staticmethod
    def _build_batch_entries(raw_batch: list[dict[str, Any]]) -> list[RequestLog]:
        return [_build_request_log(**item) for item in raw_batch]

    async def _write_batch(self, raw_batch: list[dict[str, Any]]) -> None:
        if not raw_batch:
            return
        try:
            has_body = any(item.get("request_body") is not None for item in raw_batch)
            if has_body:
                batch = await asyncio.to_thread(self._build_batch_entries, raw_batch)
            else:
                batch = self._build_batch_entries(raw_batch)
            async with self._sessions() as session:
                async with session.begin():
                    session.add_all(batch)
        except Exception:
            logger.debug("批量写入请求审计日志失败 count=%d", len(raw_batch), exc_info=True)

    async def flush(self, *, max_batches: Optional[int] = None) -> None:
        """将队列中尚未落库的日志刷新至数据库（查询接口可传 max_batches 防止高并发积压拖垮读响应）。"""
        async with self._flush_lock:
            batches_written = 0
            while not self._queue.empty():
                if max_batches is not None and batches_written >= max_batches:
                    break
                raw_batch: list[dict[str, Any]] = []
                while len(raw_batch) < self._batch_size:
                    try:
                        raw_batch.append(self._queue.get_nowait())
                    except asyncio.QueueEmpty:
                        break
                await self._write_batch(raw_batch)
                batches_written += 1

    async def _run(self) -> None:
        while not self._stopped:
            try:
                first = await asyncio.wait_for(self._queue.get(), timeout=self._flush_interval)
            except asyncio.TimeoutError:
                continue
            except asyncio.CancelledError:
                break
            raw_batch = [first]
            while len(raw_batch) < self._batch_size:
                try:
                    raw_batch.append(self._queue.get_nowait())
                except asyncio.QueueEmpty:
                    break
            async with self._flush_lock:
                await self._write_batch(raw_batch)

    async def close(self) -> None:
        self._stopped = True
        if self._task and not self._task.done():
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
        await self.flush()


async def record_request_log(
    sessions: async_sessionmaker[AsyncSession],
    **kwargs,
) -> None:
    """兼容单条同步落库调用（无缓冲器时回退使用）。"""
    try:
        async with sessions() as session:
            async with session.begin():
                session.add(_build_request_log(**kwargs))
    except Exception:
        logger.debug("写入请求审计日志失败 path=%s", kwargs.get("path"))


async def list_request_logs(
    session: AsyncSession,
    *,
    limit: int = 80,
    page: int = 1,
    cursor: Optional[str] = None,
    status_code: Optional[int] = None,
    method: Optional[str] = None,
    path_contains: Optional[str] = None,
    source: Optional[str] = None,
    imei: Optional[str] = None,
) -> dict:
    """按创建时间倒序分页查询请求日志（列表不返回大体积 request_body，仅返回是否有请求体标记）。"""
    conditions = []
    if status_code is not None:
        conditions.append(RequestLog.status_code == status_code)
    if method:
        conditions.append(RequestLog.method == method.upper())
    if path_contains:
        conditions.append(RequestLog.path.ilike(f"%{path_contains.strip()}%"))
    if source:
        conditions.append(RequestLog.source == source)
    if imei:
        conditions.append(RequestLog.imei == imei.strip())

    count_query = select(func.count(RequestLog.id))
    if conditions:
        count_query = count_query.where(*conditions)
    total = int((await session.scalar(count_query)) or 0)
    total_pages = ceil(total / limit) if total > 0 else 0

    query = select(
        RequestLog.id,
        RequestLog.method,
        RequestLog.path,
        RequestLog.query_string,
        RequestLog.source,
        RequestLog.status_code,
        RequestLog.duration_ms,
        RequestLog.request_bytes,
        RequestLog.client_ip,
        RequestLog.imei,
        RequestLog.error_code,
        RequestLog.created_at,
        RequestLog.request_body.is_not(None).label("has_request_body"),
    )
    if conditions:
        query = query.where(*conditions)

    if cursor:
        try:
            stamp, row_id = cursor.split("|")
            before = datetime.fromisoformat(stamp)
            if not before.tzinfo or not 0 < int(row_id) < 2**63:
                raise ValueError
        except ValueError as error:
            raise HTTPException(422, "游标无效") from error
        query = query.where(tuple_(RequestLog.created_at, RequestLog.id) < (before, int(row_id)))
        ordered = query.order_by(RequestLog.created_at.desc(), RequestLog.id.desc()).limit(limit + 1)
    else:
        offset = (page - 1) * limit
        ordered = query.order_by(RequestLog.created_at.desc(), RequestLog.id.desc()).offset(offset).limit(limit + 1)

    rows = list((await session.execute(ordered)).all())
    following = None
    has_more = len(rows) > limit
    if has_more:
        last = rows[limit - 1]
        following = f"{last.created_at.isoformat()}|{last.id}"
    page_rows = rows[:limit]
    items = [
        {
            "id": row.id,
            "method": row.method,
            "path": row.path,
            "query_string": row.query_string,
            "source": row.source,
            "status_code": row.status_code,
            "duration_ms": float(row.duration_ms),
            "request_bytes": row.request_bytes,
            "client_ip": row.client_ip,
            "imei": row.imei,
            "error_code": row.error_code,
            "has_request_body": bool(row.has_request_body),
            "created_at": row.created_at,
        }
        for row in page_rows
    ]
    return {
        "items": items,
        "next_cursor": following,
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
        "has_more": has_more,
    }


async def get_request_log(session: AsyncSession, log_id: int) -> dict:
    """按 ID 查询单条请求日志详情（含脱敏后的请求体）。"""
    row = await session.get(RequestLog, log_id)
    if row is None:
        raise HTTPException(404, "请求日志不存在")
    return {
        "id": row.id,
        "method": row.method,
        "path": row.path,
        "query_string": row.query_string,
        "source": row.source,
        "status_code": row.status_code,
        "duration_ms": float(row.duration_ms),
        "request_bytes": row.request_bytes,
        "client_ip": row.client_ip,
        "imei": row.imei,
        "error_code": row.error_code,
        "has_request_body": row.request_body is not None,
        "request_body": row.request_body,
        "created_at": row.created_at,
    }


async def cleanup_request_logs(
    session: AsyncSession,
    retention_days: int = 7,
    *,
    batch_size: int = 5000,
    max_batches: int = 20,
) -> int:
    """分批清理超过保留天数的请求日志，避免单次大事务锁表。"""
    cutoff = datetime.now(UTC) - timedelta(days=retention_days)
    total_deleted = 0
    for _ in range(max_batches):
        ids = (
            select(RequestLog.id)
            .where(RequestLog.created_at < cutoff)
            .order_by(RequestLog.created_at.asc(), RequestLog.id.asc())
            .limit(batch_size)
        )
        async with session.begin():
            result = await session.execute(delete(RequestLog).where(RequestLog.id.in_(ids)))
            deleted = result.rowcount or 0
        total_deleted += deleted
        if deleted < batch_size:
            break
    if total_deleted:
        logger.info("已清理过期请求日志 count=%d retention_days=%d", total_deleted, retention_days)
    return total_deleted
