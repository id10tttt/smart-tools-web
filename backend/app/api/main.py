"""统一注册设备服务路由。"""

from fastapi import APIRouter, Depends

from app.api.deps import SessionDep, require_reader
from app.api.routes import client, device, device_inspection, device_snapshot
from app.services.device_query import backlog

api_router = APIRouter()
api_router.include_router(client.router)
api_router.include_router(device.router)
api_router.include_router(device_snapshot.router)
api_router.include_router(device_inspection.router)


@api_router.get("/operations/backlog", dependencies=[Depends(require_reader)])
async def event_backlog(session: SessionDep):
    """查看待处理、执行中和失败任务的队列积压。"""
    return await backlog(session)
