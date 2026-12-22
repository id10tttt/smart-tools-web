"""设备列表、识别、主档、附件和生命周期查询。"""

from typing import Annotated, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field

from app.api.deps import DEFAULT_LIMIT, DEFAULT_PAGE, Limit, Page, SessionDep, require_reader
from app.core.config import MAX_BATCH
from app.models import Inspection, Snapshot
from app.models.device_identifier import Identity
from app.services import attachment as attachment_service
from app.services import device_query
from app.services.timeline import timeline

router = APIRouter(prefix="/devices", tags=["devices"], dependencies=[Depends(require_reader)])


def _build_identity(
    imei: Optional[str], sn: Optional[str], manufacturer: str, device_class: str
) -> Identity:
    """将查询参数规范化为设备标识，参数无效时返回 422。"""
    try:
        return Identity(
            imei=imei or None,
            serial_number=sn or None,
            manufacturer=manufacturer,
            device_class=device_class,
        )
    except ValueError as error:
        raise HTTPException(422, str(error)) from error


@router.get("")
async def list_or_lookup_devices(
    session: SessionDep,
    imei: Optional[str] = None,
    sn: Optional[str] = None,
    manufacturer: str = "Apple",
    device_class: str = "iPhone",
    sources: bool = False,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
    cursor: Optional[str] = None,
    q: Optional[str] = None,
    grade: Optional[str] = None,
    erp_status: Optional[str] = None,
):
    """传入 imei 或 sn 时按标识精准定位单台设备；否则按创建时间倒序分页列出设备（缺省 limit=80, page=1）。"""
    if imei or sn:
        identity = _build_identity(imei, sn, manufacturer, device_class)
        _, data = await device_query.find_by_identity(session, identity, sources=sources)
        return data
    return await device_query.list_devices(
        session, limit=limit, page=page, cursor=cursor, q=q, grade=grade, erp_status=erp_status
    )


@router.get("/lifecycle")
async def device_lifecycle(
    session: SessionDep,
    imei: Optional[str] = None,
    sn: Optional[str] = None,
    manufacturer: str = "Apple",
    device_class: str = "iPhone",
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
    cursor: Optional[str] = None,
    sources: bool = False,
):
    """按 IMEI 或 SN 一步查询设备主档、记录汇总及完整生命周期时间线（缺省 limit=80, page=1）。"""
    identity = _build_identity(imei, sn, manufacturer, device_class)
    row, data = await device_query.find_by_identity(session, identity, sources=sources)
    summary = await device_query.device_counts(session, row.id)
    events = await timeline(session, row.uuid, limit, cursor, page=page)
    return {"device": data, "summary": summary, "timeline": events}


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
async def snapshot_history(
    uuid: UUID,
    session: SessionDep,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
    cursor: Optional[str] = None,
):
    """分页读取设备采集历史（缺省 limit=80, page=1）。"""
    return await device_query.history(session, Snapshot, uuid, limit, cursor, page=page)


@router.get("/{uuid}/inspections")
async def inspection_history(
    uuid: UUID,
    session: SessionDep,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
    cursor: Optional[str] = None,
):
    """分页读取设备质检历史（缺省 limit=80, page=1）。"""
    return await device_query.history(session, Inspection, uuid, limit, cursor, page=page)


@router.get("/{uuid}/attachments")
async def attachment_history(
    uuid: UUID,
    request: Request,
    session: SessionDep,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
    cursor: Optional[str] = None,
    category: Optional[str] = None,
    classification: Optional[str] = None,
    include_url: bool = False,
):
    """分页读取设备关联附件列表，按需附带短期 COS 预签名链接（缺省 limit=80, page=1）。"""
    return await attachment_service.list_attachments(
        session,
        request.app.state.cos,
        device_uuid=uuid,
        limit=limit,
        page=page,
        cursor=cursor,
        category=category,
        classification=classification,
        include_url=include_url,
    )


@router.get("/{uuid}/timeline")
async def device_timeline(
    uuid: UUID,
    session: SessionDep,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
    cursor: Optional[str] = None,
):
    """合并查询采集、质检、附件和部件变化（缺省 limit=80, page=1）。"""
    return await timeline(session, uuid, limit, cursor, page=page)


@router.get("/{uuid}/component-changes")
async def component_changes(
    uuid: UUID,
    session: SessionDep,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
    cursor: Optional[str] = None,
):
    """仅返回相邻有效读数之间的变化（缺省 limit=80, page=1）。"""
    return await timeline(session, uuid, limit, cursor, changes_only=True, page=page)
