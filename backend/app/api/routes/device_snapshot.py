"""设备采集上报与详情查询。"""

import json
from uuid import UUID

from fastapi import APIRouter, Depends, Request, Response
from redis.exceptions import RedisError

from app.api.deps import BatchBody, SessionDep, require_reader
from app.models.device_snapshot import Snapshot, SnapshotComparison, SnapshotInput
from app.services.catalog import get_active_catalog
from app.services.device_ingest import submit
from app.services.device_query import detail
from app.services.timeline import compare

router = APIRouter(prefix="/device-snapshots", tags=["device-snapshots"])


@router.post("")
async def snapshot(body: SnapshotInput, request: Request, response: Response, session: SessionDep):
    """保存单次设备采集并返回事件处理状态。"""
    request.state.auth_source = body.source
    catalog = await get_active_catalog(request.app.state, session)
    results = await submit(session, SnapshotInput, [body], body.source, catalog)
    response.status_code = results[0]["status"]
    return results[0]


@router.post("/batch")
async def snapshots(body: BatchBody, request: Request, session: SessionDep):
    """按输入顺序返回批量设备采集结果。"""
    first_source = body[0].get("source") if body and isinstance(body[0], dict) else None
    if isinstance(first_source, str):
        request.state.auth_source = first_source
    catalog = await get_active_catalog(request.app.state, session)
    results = await submit(session, SnapshotInput, body, None, catalog)
    return {"items": results}


@router.post("/compare", dependencies=[Depends(require_reader)])
async def compare_snapshots(body: SnapshotComparison, request: Request, session: SessionDep):
    """比较同一设备的两次快照。"""
    cache = request.app.state.cache
    key = f"smart:reader:compare:v1:{body.previous}:{body.current}"
    if cache:
        try:
            cached = await cache.get(key)
            if cached:
                return json.loads(cached)
        except (RedisError, ValueError):
            pass
    result = await compare(session, body)
    if cache:
        try:
            await cache.set(key, json.dumps(result, default=str), ex=3600)
        except RedisError:
            pass
    return result


@router.get("/{uuid}", dependencies=[Depends(require_reader)])
async def snapshot_detail(uuid: UUID, session: SessionDep):
    """读取指定设备采集记录。"""
    return await detail(session, Snapshot, uuid)
