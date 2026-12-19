"""统一注册设备服务路由。"""

from fastapi import APIRouter

from app.api.routes import device, device_inspection, device_snapshot

api_router = APIRouter()
api_router.include_router(device.router)
api_router.include_router(device_snapshot.router)
api_router.include_router(device_inspection.router)
