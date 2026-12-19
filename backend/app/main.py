"""Smart Tools 内部设备数据 API。"""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.api.main import api_router
from app.core.config import API_V1_STR, MAX_BODY, Settings
from app.core.db import session_factory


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
    app.state.catalog = settings.smart_catalog.model_dump() if settings.smart_catalog else {}
    async with session_factory(settings.database_url) as sessions:
        app.state.sessions = sessions
        yield


app = FastAPI(title="Smart Tools", lifespan=lifespan)
app.include_router(api_router, prefix=API_V1_STR)
app.add_exception_handler(RequestValidationError, invalid_request)
app.add_exception_handler(SQLAlchemyError, unavailable)
app.add_exception_handler(OSError, unavailable)


@app.middleware("http")
async def limit_body(request: Request, call_next):
    """在解析 JSON 前限制单次请求大小。"""
    if request.method == "POST":
        length = request.headers.get("content-length", "")
        if not length.isdecimal() or len(length) > 10 or int(length) > MAX_BODY:
            return JSONResponse({"error": "size_limit"}, status_code=413)
    return await call_next(request)
