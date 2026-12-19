"""Smart Tools 内部设备数据 API。"""

import json
import os
import secrets
from contextlib import asynccontextmanager
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, FastAPI, HTTPException, Query, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import Field
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from . import queries
from .ingest import Reading, ingest
from .models import Device, Inspection, Snapshot
from .schemas import Catalog, Identity, InspectionInput, SnapshotInput

MAX_BODY = 2 * 1024 * 1024
MAX_BATCH = 100
BatchBody = Annotated[list[dict], Field(min_length=1, max_length=MAX_BATCH)]
Limit = Annotated[int, Query(ge=1, le=MAX_BATCH)]
bearer = HTTPBearer(auto_error=False)


async def authorize(request: Request, credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    """调用令牌绑定固定来源，读取权限仅授予内部查询方。"""
    if credentials:
        for source, token in request.app.state.tokens.items():
            if secrets.compare_digest(credentials.credentials.encode(), token.encode()):
                request.state.source = source
                reading = request.method == "GET" or request.url.path.endswith(("/resolve", "/batch-query"))
                if (source == "reader") != reading:
                    raise HTTPException(403, "无权访问")
                return
    raise HTTPException(401, "需要身份认证")


async def session_for(request: Request):
    """为单个请求分配独立异步数据库会话。"""
    async with request.app.state.sessions() as session:
        yield session


Session = Annotated[AsyncSession, Depends(session_for)]
router = APIRouter(prefix="/api/v1", dependencies=[Depends(authorize)])


async def submit(request: Request, session: AsyncSession, model, items: list, single: bool = False):
    """批量逐项校验，数据库提交完成后才确认成功。"""
    results = [None] * len(items)
    readings = []
    for index, item in enumerate(items):
        try:
            event = model.model_validate(item)
            if event.source != request.state.source:
                results[index] = {"status": 403, "error": "source_mismatch"}
                continue
            readings.append(Reading.parse(index, event))
        except (ValueError, OverflowError):
            results[index] = {"status": 422, "error": "invalid_event"}
    if readings:
        async with session.begin():
            await ingest(session, readings, results, request.app.state.catalog)
    if single:
        return JSONResponse(jsonable_encoder(results[0]), status_code=results[0]["status"])
    return {"items": results}


@router.post("/device-snapshots")
async def snapshot(body: SnapshotInput, request: Request, session: Session):
    """保存单次设备采集。"""
    return await submit(request, session, SnapshotInput, [body], True)


@router.post("/device-snapshots/batch")
async def snapshots(body: BatchBody, request: Request, session: Session):
    """批量补传采集记录。"""
    return await submit(request, session, SnapshotInput, body)


@router.post("/inspections")
async def inspection(body: InspectionInput, request: Request, session: Session):
    """保存单次已完成质检。"""
    return await submit(request, session, InspectionInput, [body], True)


@router.post("/inspections/batch")
async def inspections(body: BatchBody, request: Request, session: Session):
    """按提交顺序返回批量质检结果。"""
    return await submit(request, session, InspectionInput, body)


@router.post("/devices/resolve")
async def resolve(body: Identity, session: Session):
    """匹配设备，未命中时不创建档案。"""
    return (await queries.resolve(session, [body]))[0]


@router.post("/devices/batch-query")
async def batch_query(body: Annotated[list[Identity], Field(min_length=1, max_length=MAX_BATCH)], session: Session):
    """批量查询当前主档。"""
    return await queries.resolve(session, body)


@router.get("/devices/{uuid}")
async def device(uuid: UUID, session: Session, sources: bool = False):
    """读取设备主档及可选来源。"""
    row = await session.scalar(select(Device).where(Device.uuid == uuid))
    if not row:
        raise HTTPException(404, "设备不存在")
    return queries.profile(row, sources)


@router.get("/devices/{uuid}/snapshots")
async def snapshot_history(uuid: UUID, session: Session, limit: Limit = 30, cursor: str | None = None):
    """分页读取设备采集历史。"""
    return await queries.history(session, Snapshot, uuid, limit, cursor)


@router.get("/devices/{uuid}/inspections")
async def inspection_history(uuid: UUID, session: Session, limit: Limit = 30, cursor: str | None = None):
    """分页读取设备质检历史。"""
    return await queries.history(session, Inspection, uuid, limit, cursor)


@router.get("/device-snapshots/{uuid}")
async def snapshot_detail(uuid: UUID, session: Session):
    """读取指定版本的采集数据。"""
    return await queries.detail(session, Snapshot, uuid)


@router.get("/inspections/{uuid}")
async def inspection_detail(uuid: UUID, session: Session):
    """读取指定质检及当时的设备关联。"""
    return await queries.detail(session, Inspection, uuid)


async def invalid_request(request, exc):
    """避免默认校验错误响应携带原始报文。"""
    return JSONResponse({"error": "invalid_request"}, status_code=422)


async def unavailable(request, exc):
    """数据库无法完成事务时提示调用方按相同事件号重试。"""
    return JSONResponse({"error": "storage_unavailable"}, status_code=503)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """按进程维护连接池，启动过程不创建或变更数据库表。"""
    tokens = json.loads(os.environ["SMART_TOKENS"])
    if not isinstance(tokens, dict) or not tokens or any(
        not isinstance(v, str) or len(v) < 32 for v in tokens.values()
    ) or len(set(tokens.values())) != len(tokens):
        raise ValueError("来源令牌必须唯一且至少 32 位")
    app.state.tokens = tokens
    catalog = os.getenv("SMART_CATALOG")
    app.state.catalog = Catalog.model_validate_json(catalog).model_dump() if catalog else {}
    engine = create_async_engine(os.environ["DATABASE_URL"], pool_pre_ping=True,
                                 pool_size=5, max_overflow=5, hide_parameters=True)
    app.state.sessions = async_sessionmaker(engine, expire_on_commit=False)
    try:
        yield
    finally:
        await engine.dispose()


app = FastAPI(title="Smart Tools", lifespan=lifespan)
app.include_router(router)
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
