"""设备识别、主档和历史列表。"""

from typing import Annotated, Optional
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import Field

from app.api.deps import Limit, SessionDep, require_reader
from app.core.config import MAX_BATCH
from app.models import Inspection, Snapshot
from app.models.device_identifier import Identity
from app.services import device_query
from app.services.timeline import timeline

router = APIRouter(prefix="/devices", tags=["devices"], dependencies=[Depends(require_reader)])


@router.post("/resolve")
async def resolve(body: Identity, session: SessionDep):
    """匹配设备，未命中时不创建档案。"""
    return (await device_query.resolve(session, [body]))[0]


@router.post("/batch-query")
async def batch_query(body: Annotated[list[Identity], Field(min_length=1, max_length=MAX_BATCH)], session: SessionDep):
    """批量查询当前主档。"""
    return await device_query.resolve(session, body)


@router.get("/{uuid}")
async def device(uuid: UUID, session: SessionDep, sources: bool = False):
    """读取设备主档及可选来源。"""
    return await device_query.get_profile(session, uuid, sources)


@router.get("/{uuid}/snapshots")
async def snapshot_history(uuid: UUID, session: SessionDep, limit: Limit = 30, cursor: Optional[str] = None):
    """分页读取设备采集历史。"""
    return await device_query.history(session, Snapshot, uuid, limit, cursor)


@router.get("/{uuid}/inspections")
async def inspection_history(uuid: UUID, session: SessionDep, limit: Limit = 30, cursor: Optional[str] = None):
    """分页读取设备质检历史。"""
    return await device_query.history(session, Inspection, uuid, limit, cursor)


@router.get("/{uuid}/timeline")
async def device_timeline(uuid: UUID, session: SessionDep, limit: Limit = 30, cursor: Optional[str] = None):
    """合并查询采集、质检和部件变化。"""
    return await timeline(session, uuid, limit, cursor)


@router.get("/{uuid}/component-changes")
async def component_changes(uuid: UUID, session: SessionDep, limit: Limit = 30, cursor: Optional[str] = None):
    """仅返回相邻有效读数之间的变化。"""
    return await timeline(session, uuid, limit, cursor, changes_only=True)
