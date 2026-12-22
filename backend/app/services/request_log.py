"""API 请求日志异步批量持久化与按时间倒序分页检索。"""

import asyncio
import logging
from datetime import datetime
from math import ceil
from typing import Optional

from fastapi import HTTPException
from sqlalchemy import func, select, tuple_
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.models import RequestLog

logger = logging.getLogger(__name__)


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
        self._queue: asyncio.Queue[RequestLog] = asyncio.Queue(maxsize=max_queue_size)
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
        """非阻塞入队；队列满时丢弃新日志以保护高并发下的内存和主链路。"""
        if self._stopped:
            return
        entry = _build_request_log(**kwargs)
        try:
            self._queue.put_nowait(entry)
        except asyncio.QueueFull:
            logger.warning("请求审计日志队列已满，丢弃日志 path=%s", kwargs.get("path"))

    async def _write_batch(self, batch: list[RequestLog]) -> None:
        if not batch:
            return
        try:
            async with self._sessions() as session:
                async with session.begin():
                    session.add_all(batch)
        except Exception:
            logger.debug("批量写入请求审计日志失败 count=%d", len(batch), exc_info=True)

    async def flush(self) -> None:
        """立即将队列中尚未落库的日志全部刷新至数据库（供查询接口或进程退出调用）。"""
        async with self._flush_lock:
            while not self._queue.empty():
                batch: list[RequestLog] = []
                while len(batch) < self._batch_size:
                    try:
                        batch.append(self._queue.get_nowait())
                    except asyncio.QueueEmpty:
                        break
                await self._write_batch(batch)

    async def _run(self) -> None:
        while not self._stopped:
            try:
                first = await asyncio.wait_for(self._queue.get(), timeout=self._flush_interval)
            except asyncio.TimeoutError:
                continue
            except asyncio.CancelledError:
                break
            batch = [first]
            while len(batch) < self._batch_size:
                try:
                    batch.append(self._queue.get_nowait())
                except asyncio.QueueEmpty:
                    break
            async with self._flush_lock:
                await self._write_batch(batch)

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
    """按创建时间倒序分页查询请求日志（缺省 limit=80, page=1，兼容 cursor）。"""
    query = select(RequestLog)
    if status_code is not None:
        query = query.where(RequestLog.status_code == status_code)
    if method:
        query = query.where(RequestLog.method == method.upper())
    if path_contains:
        query = query.where(RequestLog.path.ilike(f"%{path_contains.strip()}%"))
    if source:
        query = query.where(RequestLog.source == source)
    if imei:
        query = query.where(RequestLog.imei == imei.strip())

    total = int((await session.scalar(select(func.count()).select_from(query.subquery()))) or 0)
    total_pages = ceil(total / limit) if total > 0 else 0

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

    rows = list(await session.scalars(ordered))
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
