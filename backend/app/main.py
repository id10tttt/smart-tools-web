"""Smart Tools 内部设备数据 API。"""

import json
import logging
from contextlib import asynccontextmanager
from time import perf_counter

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from redis.asyncio import Redis
from redis.exceptions import RedisError
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.api.main import api_router
from app.core.config import API_V1_STR, MAX_ATTACHMENT_BODY, MAX_BODY, Settings
from app.core.db import session_factory
from app.services.catalog import load_catalog
from app.services.cos_storage import CosStorage

logger = logging.getLogger("uvicorn.error")
ATTACHMENT_UPLOAD_PATH = f"{API_V1_STR}/attachments"


async def invalid_request(request, exc):
    """避免默认校验错误响应携带原始报文。"""
    return JSONResponse({"error": "invalid_request"}, status_code=422)


async def unavailable(request, exc):
    """数据库无法完成事务时提示调用方按相同事件号重试。"""
    return JSONResponse({"error": "storage_unavailable"}, status_code=503)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """启动时校验运行配置并初始化进程内共享资源。"""
    settings = Settings()
    app.state.settings = settings
    app.state.cos = CosStorage(settings) if settings.cos_configured else None
    catalog = settings.smart_catalog
    if settings.smart_catalog_file:
        catalog = json.loads(settings.smart_catalog_file.read_text(encoding="utf-8"))
    app.state.catalog = load_catalog(catalog) if catalog is not None else {}
    cache = Redis.from_url(settings.redis_url, socket_connect_timeout=0.3, socket_timeout=0.3,
                           decode_responses=True) if settings.redis_url else None
    app.state.cache = cache
    try:
        async with session_factory(settings.database_url) as sessions:
            app.state.sessions = sessions
            yield
    finally:
        if cache:
            await cache.aclose()


app = FastAPI(title="Smart Tools", lifespan=lifespan)
app.include_router(api_router, prefix=API_V1_STR)
app.add_exception_handler(RequestValidationError, invalid_request)
app.add_exception_handler(SQLAlchemyError, unavailable)
app.add_exception_handler(OSError, unavailable)


@app.get("/health/live", include_in_schema=False)
async def live():
    """仅检查应用进程是否响应。"""
    return {"status": "ok"}


@app.get("/health/ready", include_in_schema=False)
async def ready(request: Request):
    """检查业务表可访问性，缓存故障只报告降级。"""
    async with request.app.state.sessions() as session:
        await session.execute(text("SELECT d.uuid, s.cycle_count, i.defect_ids, o.lease_until, t.item_key, "
                                   "a.object_key, e.synced_at "
                                   "FROM devices d, device_snapshots s, device_inspections i, "
                                   "outbox_events o, device_inspection_items t, "
                                   "device_attachments a, erp_sync_jobs e LIMIT 0"))
    cache = request.app.state.cache
    try:
        status = "ok" if cache and await cache.ping() else "disabled"
    except RedisError:
        status = "degraded"
    return {"database": "ok", "redis": status, "cos": "ok" if request.app.state.cos else "disabled"}


@app.middleware("http")
async def limit_body(request: Request, call_next):
    """按路由分级限制单次请求大小：普通 JSON 10MB，附件上传 50MB。"""
    if request.method == "POST":
        limit = MAX_ATTACHMENT_BODY if request.url.path == ATTACHMENT_UPLOAD_PATH else MAX_BODY
        length = request.headers.get("content-length", "")
        if not length.isdecimal() or len(length) > 10 or int(length) > limit:
            return JSONResponse({"error": "size_limit"}, status_code=413)
    start = perf_counter()
    response = await call_next(request)
    duration = (perf_counter() - start) * 1000
    response.headers["Server-Timing"] = f"app;dur={duration:.2f}"
    if duration > 500 or response.status_code >= 500:
        logger.warning("接口异常或耗时偏高 route=%s status=%s elapsed_ms=%.1f",
                       getattr(request.scope.get("route"), "path", ""), response.status_code, duration)
    return response
