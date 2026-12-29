"""统一注册设备服务路由与运维监控接口。"""

from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request

from app.api.deps import DEFAULT_LIMIT, DEFAULT_PAGE, Limit, Page, SessionDep, require_reader
from app.api.routes import attachment, auth, client, device, device_inspection, device_snapshot, vpp
from app.services.catalog import get_catalog_status, list_catalog_items, sync_erp_catalog
from app.services.device_query import backlog
from app.services.erp_sync import erp_sync_overview, retry_erp_sync
from app.services.request_log import get_request_log, list_request_logs
from app.services.worker_log import list_worker_logs

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(client.router)
api_router.include_router(device.router)
api_router.include_router(device_snapshot.router)
api_router.include_router(device_inspection.router)
api_router.include_router(attachment.router)
api_router.include_router(vpp.router)


@api_router.get("/operations/backlog", dependencies=[Depends(require_reader)])
async def event_backlog(session: SessionDep):
    """查看待处理、执行中和失败任务的队列积压。"""
    return await backlog(session)


@api_router.get("/operations/erp-sync", dependencies=[Depends(require_reader)])
async def erp_sync_status(
    session: SessionDep,
    status: Optional[str] = None,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
):
    """查看质检报告向 ERP 同步的队列统计与明细（缺省 limit=80, page=1）。"""
    return await erp_sync_overview(session, status=status, limit=limit, page=page)


@api_router.post("/operations/erp-sync/{uuid}/retry", dependencies=[Depends(require_reader)])
async def erp_sync_retry(uuid: UUID, session: SessionDep):
    """将指定质检报告的 ERP 同步任务重置为立即重试。"""
    return await retry_erp_sync(session, uuid)


@api_router.get("/operations/catalog", dependencies=[Depends(require_reader)])
async def catalog_status(request: Request, session: SessionDep):
    """查看本地设备型号、容量与颜色映射表统计及最近同步状态。"""
    return await get_catalog_status(
        session,
        request.app.state.settings,
        request.app.state.cache,
    )


@api_router.get("/operations/catalog/items", dependencies=[Depends(require_reader)])
async def catalog_items(
    request: Request,
    session: SessionDep,
    q: Optional[str] = None,
    device_type: Optional[str] = None,
    missing: Optional[str] = None,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
):
    """按机型聚合分页查看已同步的型号、容量 SKU 与颜色映射（只读）。"""
    return await list_catalog_items(
        session,
        request.app.state.settings,
        request.app.state.cache,
        q=q,
        device_type=device_type,
        missing=missing,
        limit=limit,
        page=page,
    )


@api_router.post("/operations/catalog/sync", dependencies=[Depends(require_reader)])
async def catalog_sync(request: Request, session: SessionDep):
    """立即从 ERP 同步最新的设备型号、容量与颜色映射到本地数据库并刷新缓存。"""
    settings = request.app.state.settings
    if not settings.erp_mappings_url:
        raise HTTPException(400, "ERP_BASE_URL 未配置，无法同步设备映射")
    try:
        summary, catalog = await sync_erp_catalog(
            session,
            settings,
            http_client=request.app.state.erp_http_client,
            cache=request.app.state.cache,
            force=True,
        )
    except Exception as exc:
        raise HTTPException(502, f"同步 ERP 设备映射失败: {exc}") from exc
    if catalog is not None:
        request.app.state.catalog = catalog
        request.app.state.catalog_version = summary.get("version")
    return summary


@api_router.get("/operations/request-logs", dependencies=[Depends(require_reader)])
async def request_logs(
    request: Request,
    session: SessionDep,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
    cursor: Optional[str] = None,
    status_code: Optional[int] = None,
    method: Optional[str] = None,
    path: Optional[str] = None,
    source: Optional[str] = None,
    imei: Optional[str] = None,
):
    """按创建时间倒序分页检索 API 请求日志（缺省 limit=80, page=1）。"""
    log_buffer = getattr(request.app.state, "log_buffer", None)
    if log_buffer is not None:
        await log_buffer.flush(max_batches=2)
    return await list_request_logs(
        session,
        limit=limit,
        page=page,
        cursor=cursor,
        status_code=status_code,
        method=method,
        path_contains=path,
        source=source,
        imei=imei,
    )


@api_router.get("/operations/request-logs/{log_id}", dependencies=[Depends(require_reader)])
async def request_log_detail(log_id: int, request: Request, session: SessionDep):
    """按 ID 获取单条 API 请求日志详情（包含脱敏后的请求体内容）。"""
    log_buffer = getattr(request.app.state, "log_buffer", None)
    if log_buffer is not None:
        await log_buffer.flush(max_batches=2)
    return await get_request_log(session, log_id)


@api_router.get("/operations/worker-logs", dependencies=[Depends(require_reader)])
async def worker_logs(
    request: Request,
    level: Optional[str] = None,
    source: Optional[str] = None,
    q: Optional[str] = None,
    limit: int = Query(default=100, ge=1, le=500),
):
    """按时间倒序读取 Redis Stream 中缓存的 Celery Worker / Beat 日志。"""
    cache = getattr(request.app.state, "cache", None)
    return await list_worker_logs(cache, level=level, source=source, q=q, limit=limit)
