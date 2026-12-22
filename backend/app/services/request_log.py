"""API 请求日志持久化与按时间倒序检索。"""

import logging
from datetime import datetime
from typing import Optional

from fastapi import HTTPException
from sqlalchemy import select, tuple_
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.models import RequestLog

logger = logging.getLogger(__name__)


async def record_request_log(
    sessions: async_sessionmaker[AsyncSession],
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
) -> None:
    """使用独立会话写入请求日志，写日志异常不得影响主业务响应。"""
    try:
        async with sessions() as session:
            async with session.begin():
                session.add(RequestLog(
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
                ))
    except Exception:
        logger.debug("写入请求审计日志失败 path=%s", path)


async def list_request_logs(
    session: AsyncSession,
    *,
    limit: int = 50,
    cursor: Optional[str] = None,
    status_code: Optional[int] = None,
    method: Optional[str] = None,
    path_contains: Optional[str] = None,
    source: Optional[str] = None,
    imei: Optional[str] = None,
) -> dict:
    """按创建时间倒序分页查询请求日志。"""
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

    if cursor:
        try:
            stamp, row_id = cursor.split("|")
            before = datetime.fromisoformat(stamp)
            if not before.tzinfo or not 0 < int(row_id) < 2**63:
                raise ValueError
        except ValueError as error:
            raise HTTPException(422, "游标无效") from error
        query = query.where(tuple_(RequestLog.created_at, RequestLog.id) < (before, int(row_id)))

    rows = list(await session.scalars(
        query.order_by(RequestLog.created_at.desc(), RequestLog.id.desc()).limit(limit + 1)
    ))
    following = None
    if len(rows) > limit:
        last = rows[limit - 1]
        following = f"{last.created_at.isoformat()}|{last.id}"
    page = rows[:limit]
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
        for row in page
    ]
    return {"items": items, "next_cursor": following}
