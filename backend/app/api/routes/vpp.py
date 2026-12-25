"""Apple VPP v2 异步许可分发接口、Webhook 回调与控制台运维接口。"""

from __future__ import annotations

import asyncio
import hmac
import logging
from typing import Any, Optional
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Request
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import func, select

from app.api.deps import DEFAULT_LIMIT, DEFAULT_PAGE, Limit, Page, SessionDep, require_reader
from app.models.vpp import VppApp, VppLicense, VppLocation, VppTask
from app.services.vpp_client import VppError, is_manifest_url
from app.services.vpp_service import (
    PENDING_TASK_STATUSES,
    VppBusinessError,
    create_license_task,
    handle_webhook,
    report_install_result,
    retry_failed_task,
    sync_location_and_assets,
    update_app_metadata,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/vpp", tags=["vpp"])


# ── Pydantic 请求模型 ─────────────────────────────────────────────────────────


class PackageSnapshotInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    manifest_url: str
    adam_id: str
    bundle_id: str
    version: str
    url: str
    sha256: str


class CreateAssignTaskInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    app_id: int
    serial_number: str
    request_key: str = Field(min_length=1, max_length=128)
    station_id: Optional[str] = Field(default=None, max_length=128)
    imei: Optional[str] = Field(default=None, max_length=32)
    package_snapshot: Optional[PackageSnapshotInput] = None


class InstallResultInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    success: bool
    installed_version: Optional[str] = Field(default=None, max_length=128)
    install_error: Optional[str] = Field(default=None, max_length=500)


class UpdateAppInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: Optional[str] = Field(default=None, max_length=255)
    active: Optional[bool] = None
    bundle_id: Optional[str] = Field(default=None, max_length=255)
    package_url: Optional[str] = Field(default=None, max_length=1024)
    package_version: Optional[str] = Field(default=None, max_length=128)
    package_sha256: Optional[str] = Field(default=None, max_length=64)


class BatchRevokeInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    app_id: int
    serial_numbers: list[str] = Field(min_length=1, max_length=100)
    station_id: Optional[str] = Field(default=None, max_length=128)


# ── 序列化辅助 ────────────────────────────────────────────────────────────────


def _serialize_app(app: VppApp) -> dict[str, Any]:
    manifest_mode = is_manifest_url(app.package_url)
    return {
        "id": app.id,
        "name": app.name,
        "active": app.active,
        "adam_id": app.adam_id,
        "pricing_param": app.pricing_param,
        "bundle_id": app.bundle_id,
        "device_assignable": app.device_assignable,
        "revocable": app.revocable,
        "available_count": app.available_count,
        "assigned_count": app.assigned_count,
        "package_mode": "manifest" if manifest_mode else ("direct" if app.package_url else "none"),
        "package_url": app.package_url,
        "package_version": None if manifest_mode else app.package_version,
        "package_sha256": None if manifest_mode else app.package_sha256,
        "last_sync_at": app.last_sync_at.isoformat() if app.last_sync_at else None,
    }


def _serialize_task(task: VppTask) -> dict[str, Any]:
    return {
        "task_id": str(task.task_uuid),
        "request_key": task.request_key,
        "app_id": task.app_id,
        "serial_number": task.serial_number,
        "imei": task.device_imei,
        "station_id": task.station_id,
        "operation": task.operation,
        "status": task.status,
        "apple_event_id": task.apple_event_id,
        "attempts": task.attempts,
        "error_code": task.error_code,
        "error_message": task.error_message,
        "package": {
            "manifest_url": task.package_manifest_url,
            "version": task.package_version,
            "url": task.package_url,
            "sha256": task.package_sha256,
            "bundle_id": task.bundle_id,
        },
        "installed_version": task.installed_version,
        "install_error": task.install_error,
        "installed_at": task.installed_at.isoformat() if task.installed_at else None,
        "completed_at": task.completed_at.isoformat() if task.completed_at else None,
        "created_at": task.created_at.isoformat() if task.created_at else None,
        "updated_at": task.updated_at.isoformat() if task.updated_at else None,
    }


def _serialize_license(lic: VppLicense) -> dict[str, Any]:
    return {
        "id": lic.id,
        "app_id": lic.app_id,
        "serial_number": lic.serial_number,
        "imei": lic.device_imei,
        "state": lic.state,
        "verified_at": lic.verified_at.isoformat() if lic.verified_at else None,
        "expires_at": lic.expires_at.isoformat() if lic.expires_at else None,
        "last_event_id": lic.last_event_id,
        "last_task_id": lic.last_task_id,
        "updated_at": lic.updated_at.isoformat() if lic.updated_at else None,
    }


def _send_celery_sync(tasks: list[tuple[str, list[Any]]]) -> None:
    """在工作线程中执行同步 Kombu/Redis 投递，避免阻塞异步事件循环。"""
    from app.worker import celery

    for task_name, args in tasks:
        try:
            celery.send_task(task_name, args=args, queue="vpp")
        except Exception:
            logger.warning("投递 Celery VPP 任务失败 task=%s args=%s（将由 Beat 兜底）", task_name, args)


async def _dispatch_celery(request: Request, task_name: str, *args: Any) -> None:
    """尽最大努力异步投递 Celery 任务；Broker 不可用时由 Beat 定时兜底。"""
    if not request.app.state.settings.redis_url:
        return
    await asyncio.to_thread(_send_celery_sync, [(task_name, list(args))])


async def _dispatch_celery_batch(request: Request, tasks: list[tuple[str, list[Any]]]) -> None:
    """在单次线程切换内批量投递多个 Celery VPP 任务。"""
    if not tasks or not request.app.state.settings.redis_url:
        return
    await asyncio.to_thread(_send_celery_sync, tasks)


def _require_vpp_client(request: Request):
    client = getattr(request.app.state, "vpp_client", None)
    if client is None:
        raise HTTPException(503, "VPP 服务未配置（请设置 VPP_TOKEN_FILE 或 VPP_CONTENT_TOKEN）")
    return client


# ── Apple Webhook 回调（中间件已豁免 RSA，独立校验 Bearer Token）──────────────


@router.post("/webhook")
async def apple_vpp_webhook(
    request: Request,
    session: SessionDep,
    authorization: Optional[str] = Header(default=None),
):
    """接收 Apple VPP v2 实时事件通知（TEST_NOTIFICATION / ASSET_MANAGEMENT / ASSET_COUNT）。"""
    secret = request.app.state.settings.VPP_WEBHOOK_SECRET
    if not secret:
        raise HTTPException(503, "VPP Webhook 密钥未配置")

    provided = ""
    if authorization and authorization.lower().startswith("bearer "):
        provided = authorization[7:].strip()
    if not provided or not hmac.compare_digest(provided, secret):
        raise HTTPException(401, "Webhook 鉴权失败")

    try:
        payload = await request.json()
    except Exception:
        raise HTTPException(400, "Webhook 请求体必须为合法 JSON") from None
    if not isinstance(payload, dict):
        raise HTTPException(400, "Webhook 请求体必须为 JSON 对象")

    request.state.auth_source = "apple_vpp_webhook"
    request.state.log_request_body = payload
    outcome = await handle_webhook(session, payload)

    pending_tasks: list[tuple[str, list[Any]]] = [
        ("smart.vpp.process_task", [task_id]) for task_id in (outcome.get("task_ids") or [])
    ]
    if outcome.get("trigger_asset_sync"):
        pending_tasks.append(("smart.vpp.sync_assets", []))
    await _dispatch_celery_batch(request, pending_tasks)

    return {"ok": True, "status": outcome["status"]}


# ── 桌面端 / 客户端接口 ───────────────────────────────────────────────────────


@router.get("/apps")
async def list_distributable_apps(session: SessionDep):
    """获取当前启用且支持设备分配的应用列表及包元数据。"""
    apps = (
        await session.execute(
            select(VppApp)
            .where(VppApp.active.is_(True), VppApp.device_assignable.is_(True))
            .order_by(VppApp.id)
        )
    ).scalars().all()
    return {"items": [_serialize_app(a) for a in apps]}


@router.post("/tasks", status_code=202)
async def create_assign_task(body: CreateAssignTaskInput, request: Request, session: SessionDep):
    """幂等创建异步许可分配任务并立即投递后台处理，不阻塞等待 Apple。"""
    request.state.auth_source = "desktop_vpp"
    try:
        task, created = await create_license_task(
            session,
            request.app.state.settings,
            app_id=body.app_id,
            serial_number=body.serial_number,
            request_key=body.request_key,
            operation="assign",
            station_id=body.station_id,
            device_imei=body.imei,
            package_snapshot=body.package_snapshot.model_dump() if body.package_snapshot else None,
        )
    except VppBusinessError as exc:
        raise HTTPException(exc.status_code, str(exc)) from None

    if created or task.status in PENDING_TASK_STATUSES:
        await _dispatch_celery(request, "smart.vpp.process_task", task.id)

    return _serialize_task(task)


@router.get("/tasks/{task_uuid}")
async def get_task(task_uuid: UUID, session: SessionDep):
    """按 task_id (UUID) 查询异步许可任务状态与包快照。"""
    task = (
        await session.execute(select(VppTask).where(VppTask.task_uuid == task_uuid).limit(1))
    ).scalar_one_or_none()
    if task is None:
        raise HTTPException(404, "任务不存在")
    return _serialize_task(task)


@router.post("/tasks/{task_uuid}/install-result")
async def submit_install_result(
    task_uuid: UUID, body: InstallResultInput, request: Request, session: SessionDep
):
    """桌面端 USB 安装完成后上报结果。"""
    request.state.auth_source = "desktop_vpp"
    try:
        task = await report_install_result(
            session,
            task_uuid,
            success=body.success,
            installed_version=body.installed_version,
            install_error=body.install_error,
        )
    except VppBusinessError as exc:
        raise HTTPException(exc.status_code, str(exc)) from None
    return _serialize_task(task)


@router.get("/licenses/{serial_number}")
async def get_device_licenses(serial_number: str, session: SessionDep):
    """按设备序列号查询本地已核实的 Apple 许可台账。"""
    sn = serial_number.strip().upper()
    rows = (
        await session.execute(
            select(VppLicense).where(VppLicense.serial_number == sn).order_by(VppLicense.id.desc())
        )
    ).scalars().all()
    return {"serial_number": sn, "items": [_serialize_license(r) for r in rows]}


# ── 控制台管理员接口（需 Console JWT）─────────────────────────────────────────


@router.get("/admin/location", dependencies=[Depends(require_reader)])
async def get_location_overview(request: Request, session: SessionDep):
    """查看单位置 VPP 注册状态、令牌有效期、Webhook 订阅与任务队列统计。"""
    loc = (await session.execute(select(VppLocation).order_by(VppLocation.id).limit(1))).scalar_one_or_none()
    status_rows = (
        await session.execute(select(VppTask.status, func.count(VppTask.id)).group_by(VppTask.status))
    ).all()
    task_counts = {status: count for status, count in status_rows}
    settings = request.app.state.settings
    return {
        "vpp_enabled": settings.vpp_enabled,
        "configured_webhook_url": settings.VPP_WEBHOOK_URL,
        "license_expire_days": settings.VPP_LICENSE_EXPIRE_DAYS,
        "location": None
        if loc is None
        else {
            "apple_uid": loc.apple_uid,
            "service_id": loc.service_id,
            "service_name": loc.service_name,
            "organization_name": loc.organization_name,
            "token_expires_at": loc.token_expires_at.isoformat() if loc.token_expires_at else None,
            "client_registered": loc.client_registered,
            "webhook_url": loc.webhook_url,
            "subscribed_notifications": loc.subscribed_notifications or [],
            "last_sync_at": loc.last_sync_at.isoformat() if loc.last_sync_at else None,
            "last_error": loc.last_error,
        },
        "task_counts": task_counts,
    }


@router.post("/admin/sync", dependencies=[Depends(require_reader)])
async def sync_vpp_location(request: Request):
    """向 Apple 注册/更新服务与 Webhook，并同步设备可分配应用资产。"""
    client = _require_vpp_client(request)
    try:
        return await sync_location_and_assets(
            request.app.state.sessions,
            client,
            request.app.state.settings,
        )
    except VppError as exc:
        raise HTTPException(502 if exc.http_status and exc.http_status >= 500 else 400, str(exc)) from None


@router.get("/admin/apps", dependencies=[Depends(require_reader)])
async def admin_list_apps(session: SessionDep):
    """管理端查看全部应用资产（含未启用或不可分配项）。"""
    apps = (await session.execute(select(VppApp).order_by(VppApp.id))).scalars().all()
    return {"items": [_serialize_app(a) for a in apps]}


@router.patch("/admin/apps/{app_id}", dependencies=[Depends(require_reader)])
async def admin_update_app(app_id: int, body: UpdateAppInput, session: SessionDep):
    """管理端配置应用名称、启停、Bundle ID 和正式包清单/直链元数据。"""
    try:
        app = await update_app_metadata(
            session,
            app_id,
            name=body.name,
            active=body.active,
            bundle_id=body.bundle_id,
            package_url=body.package_url,
            package_version=body.package_version,
            package_sha256=body.package_sha256,
        )
    except VppBusinessError as exc:
        raise HTTPException(exc.status_code, str(exc)) from None
    return _serialize_app(app)


@router.post("/admin/licenses/revoke", status_code=202, dependencies=[Depends(require_reader)])
async def admin_batch_revoke(body: BatchRevokeInput, request: Request, session: SessionDep):
    """管理端批量或单台回收设备许可（Worker 自动合并为单次 Apple 批量请求）。"""
    tasks = []
    for sn in dict.fromkeys(s.strip().upper() for s in body.serial_numbers if s.strip()):
        try:
            task, _ = await create_license_task(
                session,
                request.app.state.settings,
                app_id=body.app_id,
                serial_number=sn,
                request_key=str(uuid4()),
                operation="revoke",
                station_id=body.station_id or "admin-revoke",
            )
            tasks.append(task)
        except VppBusinessError as exc:
            raise HTTPException(exc.status_code, f"{sn}: {exc}") from None

    if tasks:
        await _dispatch_celery(request, "smart.vpp.drain")

    return {"count": len(tasks), "items": [_serialize_task(t) for t in tasks]}


@router.get("/admin/tasks", dependencies=[Depends(require_reader)])
async def admin_list_tasks(
    session: SessionDep,
    status: Optional[str] = None,
    operation: Optional[str] = None,
    serial_number: Optional[str] = None,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
):
    """管理端分页查看 VPP 异步任务列表。"""
    stmt = select(VppTask)
    count_stmt = select(func.count(VppTask.id))
    if status:
        stmt = stmt.where(VppTask.status == status)
        count_stmt = count_stmt.where(VppTask.status == status)
    if operation:
        stmt = stmt.where(VppTask.operation == operation)
        count_stmt = count_stmt.where(VppTask.operation == operation)
    if serial_number:
        sn = serial_number.strip().upper()
        stmt = stmt.where(VppTask.serial_number == sn)
        count_stmt = count_stmt.where(VppTask.serial_number == sn)

    total = (await session.execute(count_stmt)).scalar_one()
    rows = (
        await session.execute(stmt.order_by(VppTask.id.desc()).offset((page - 1) * limit).limit(limit))
    ).scalars().all()
    return {"total": total, "page": page, "limit": limit, "items": [_serialize_task(r) for r in rows]}


@router.post("/admin/tasks/{task_uuid}/retry", dependencies=[Depends(require_reader)])
async def admin_retry_task(task_uuid: UUID, request: Request, session: SessionDep):
    """管理端重试失败的 VPP 许可任务。"""
    try:
        task = await retry_failed_task(session, request.app.state.settings, task_uuid)
    except VppBusinessError as exc:
        raise HTTPException(exc.status_code, str(exc)) from None
    await _dispatch_celery(request, "smart.vpp.process_task", task.id)
    return _serialize_task(task)


@router.get("/admin/licenses", dependencies=[Depends(require_reader)])
async def admin_list_licenses(
    session: SessionDep,
    state: Optional[str] = None,
    app_id: Optional[int] = None,
    serial_number: Optional[str] = None,
    imei: Optional[str] = None,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
):
    """管理端分页查询设备许可台账。"""
    stmt = select(VppLicense)
    count_stmt = select(func.count(VppLicense.id))
    if state:
        stmt = stmt.where(VppLicense.state == state)
        count_stmt = count_stmt.where(VppLicense.state == state)
    if app_id is not None:
        stmt = stmt.where(VppLicense.app_id == app_id)
        count_stmt = count_stmt.where(VppLicense.app_id == app_id)
    if serial_number:
        sn = serial_number.strip().upper()
        stmt = stmt.where(VppLicense.serial_number == sn)
        count_stmt = count_stmt.where(VppLicense.serial_number == sn)
    if imei:
        stmt = stmt.where(VppLicense.device_imei == imei.strip())
        count_stmt = count_stmt.where(VppLicense.device_imei == imei.strip())

    total = (await session.execute(count_stmt)).scalar_one()
    rows = (
        await session.execute(stmt.order_by(VppLicense.id.desc()).offset((page - 1) * limit).limit(limit))
    ).scalars().all()
    return {"total": total, "page": page, "limit": limit, "items": [_serialize_license(r) for r in rows]}
