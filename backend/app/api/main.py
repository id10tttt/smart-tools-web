"""统一注册设备服务路由。"""

from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends

from app.api.deps import Limit, SessionDep, require_reader
from app.api.routes import attachment, client, device, device_inspection, device_snapshot
from app.services.device_query import backlog
from app.services.erp_sync import erp_sync_overview, retry_erp_sync

api_router = APIRouter()
api_router.include_router(client.router)
api_router.include_router(device.router)
api_router.include_router(device_snapshot.router)
api_router.include_router(device_inspection.router)
api_router.include_router(attachment.router)


@api_router.get("/operations/backlog", dependencies=[Depends(require_reader)])
async def event_backlog(session: SessionDep):
    """查看待处理、执行中和失败任务的队列积压。"""
    return await backlog(session)


@api_router.get("/operations/erp-sync", dependencies=[Depends(require_reader)])
async def erp_sync_status(session: SessionDep, status: Optional[str] = None, limit: Limit = 50):
    """查看质检报告向 ERP 同步的队列统计与明细。"""
    return await erp_sync_overview(session, status=status, limit=limit)


@api_router.post("/operations/erp-sync/{uuid}/retry", dependencies=[Depends(require_reader)])
async def erp_sync_retry(uuid: UUID, session: SessionDep):
    """将指定质检报告的 ERP 同步任务重置为立即重试。"""
    return await retry_erp_sync(session, uuid)
