"""设备列表、识别、主档、附件和生命周期查询。"""

import asyncio
from typing import Annotated, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

from app.api.deps import DEFAULT_LIMIT, DEFAULT_PAGE, Limit, Page, SessionDep, require_reader
from app.core.config import MAX_BATCH
from app.models import Inspection, Snapshot
from app.models.device_identifier import Identity
from app.services import attachment as attachment_service
from app.services import device_query
from app.services.erp_trace_pull import (
    get_erp_trace_sync_status,
    set_erp_trace_sync_enabled,
)
from app.services.timeline import timeline

router = APIRouter(prefix="/devices", tags=["devices"], dependencies=[Depends(require_reader)])


class ErpTraceSyncToggleBody(BaseModel):
    """ERP 追溯自动同步开关请求体。"""

    enabled: bool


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
    has_report: Optional[bool] = None,
):
    """传入 imei 或 sn 时按标识精准定位单台设备；否则按创建时间倒序分页列出设备（缺省 limit=80, page=1）。"""
    if imei or sn:
        identity = _build_identity(imei, sn, manufacturer, device_class)
        _, data = await device_query.find_by_identity(session, identity, sources=sources)
        return data
    return await device_query.list_devices(
        session,
        limit=limit,
        page=page,
        cursor=cursor,
        q=q,
        grade=grade,
        erp_status=erp_status,
        has_report=has_report,
    )


@router.get("/stats")
async def device_stats(session: SessionDep):
    """汇总近 7 日每日激活与质检设备数、今日/昨日统计及近 7 日每日按机型/内存/颜色分组统计。"""
    return await device_query.device_daily_stats(session)


@router.get("/erp-trace-sync/status")
async def erp_trace_sync_status(request: Request, session: SessionDep):
    """查询 ERP 批次追溯同步开关、运行态与最近执行结果。"""
    return await get_erp_trace_sync_status(
        session,
        request.app.state.settings,
        request.app.state.cache,
    )


@router.put("/erp-trace-sync/toggle")
async def toggle_erp_trace_sync(body: ErpTraceSyncToggleBody, request: Request, session: SessionDep):
    """动态切换 ERP 批次追溯定时同步开关，无需重启服务。"""
    settings = request.app.state.settings
    if body.enabled and not settings.erp_sync_enabled:
        raise HTTPException(400, "ERP 认证凭据未配置，无法开启同步")
    try:
        await set_erp_trace_sync_enabled(request.app.state.cache, body.enabled)
    except RuntimeError as exc:
        raise HTTPException(503, str(exc)) from exc
    if body.enabled and settings.redis_url:
        try:
            from app.worker import celery

            await asyncio.to_thread(
                celery.send_task, "smart.erp_trace_pull", kwargs={"force": False}, queue="erp_sync"
            )
        except Exception:
            pass
    return await get_erp_trace_sync_status(session, settings, request.app.state.cache)


@router.post("/erp-trace-sync/trigger")
async def trigger_erp_trace_sync(request: Request, session: SessionDep):
    """手动投递一次 ERP 批次追溯增量同步任务。"""
    settings = request.app.state.settings
    if not settings.erp_sync_enabled:
        raise HTTPException(400, "ERP 认证凭据未配置，无法触发同步")
    if not settings.redis_url:
        raise HTTPException(503, "Redis/Celery 未配置，无法投递异步同步任务")
    try:
        from app.worker import celery

        await asyncio.to_thread(
            celery.send_task, "smart.erp_trace_pull", kwargs={"force": True}, queue="erp_sync"
        )
    except Exception as exc:
        raise HTTPException(503, f"投递同步任务失败: {exc}") from exc
    status_data = await get_erp_trace_sync_status(session, settings, request.app.state.cache)
    return {"ok": True, "queued": True, **status_data}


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
    events = await timeline(session, row.uuid, limit, cursor, page=page, device_id=row.id)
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
