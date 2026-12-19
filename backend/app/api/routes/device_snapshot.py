"""设备采集上报与详情查询。"""

from uuid import UUID

from fastapi import APIRouter, Depends, Request, Response

from app.api.deps import BatchBody, CurrentSource, SessionDep, require_reader
from app.models.device_snapshot import Snapshot, SnapshotInput
from app.services.device_ingest import submit
from app.services.device_query import detail

router = APIRouter(prefix="/device-snapshots", tags=["device-snapshots"])


@router.post("")
async def snapshot(
    body: SnapshotInput, request: Request, response: Response, session: SessionDep, source: CurrentSource
):
    """保存单次设备采集并返回事件处理状态。"""
    results = await submit(session, SnapshotInput, [body], source, request.app.state.catalog)
    response.status_code = results[0]["status"]
    return results[0]


@router.post("/batch")
async def snapshots(body: BatchBody, request: Request, session: SessionDep, source: CurrentSource):
    """按输入顺序返回批量设备采集结果。"""
    results = await submit(session, SnapshotInput, body, source, request.app.state.catalog)
    return {"items": results}


@router.get("/{uuid}", dependencies=[Depends(require_reader)])
async def snapshot_detail(uuid: UUID, session: SessionDep):
    """读取指定设备采集记录。"""
    return await detail(session, Snapshot, uuid)
