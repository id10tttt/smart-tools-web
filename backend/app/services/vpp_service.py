"""Apple VPP 异步许可编排、Webhook 回调处理、批量到期回收与包快照管理。"""

from __future__ import annotations

from collections import defaultdict
from datetime import UTC, datetime, timedelta
import logging
from typing import Any, Optional
from uuid import NAMESPACE_URL, UUID, uuid4, uuid5

from sqlalchemy import and_, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.config import ServiceSettings
from app.models.vpp import VppApp, VppLicense, VppLocation, VppTask, VppWebhookEvent
from app.services.vpp_client import (
    AppleVppClient,
    VppError,
    extract_next_page,
    has_device_assignment,
    is_idempotent_failure,
    is_manifest_url,
    normalize_imei,
    normalize_serial,
    parse_event_status,
    redact_payload,
    validate_manifest_snapshot,
    validate_package_metadata,
)

logger = logging.getLogger(__name__)

PENDING_TASK_STATUSES = ("queued", "submitted", "verifying")
LEASE_SECONDS = 45
MAX_VERIFY_ATTEMPTS = 5
POLL_BACKOFF_SECONDS = (2, 5, 10, 20, 30)
VERIFY_BACKOFF_SECONDS = (2, 4, 8, 12, 15)
WEBHOOK_NOTIFICATION_TYPES = ["ASSET_MANAGEMENT", "ASSET_COUNT"]
EXPIRATION_STATION = "vpp-auto-expiration"


class VppBusinessError(ValueError):
    """业务参数或状态冲突错误，对应 HTTP 400 / 404 / 409。"""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.status_code = status_code


def _now() -> datetime:
    return datetime.now(UTC)


def _backoff(schedule: tuple[int, ...], attempt: int) -> int:
    idx = min(max(attempt, 0), len(schedule) - 1)
    return schedule[idx]


def _check_apple_uid(location: VppLocation, data: dict[str, Any]) -> str:
    uid = str(data.get("uId") or "").strip()
    if not uid:
        raise VppError("Apple 响应缺少位置标识 uId", error_code="missing_uid")
    if location.apple_uid and location.apple_uid != uid:
        raise VppError(
            f"Apple 位置 ID 不匹配（已绑定 {location.apple_uid}，当前令牌为 {uid}），禁止跨位置写入",
            error_code="uid_mismatch",
        )
    return uid


async def get_or_init_location(session: AsyncSession, settings: ServiceSettings) -> VppLocation:
    """获取或初始化单位置记录（短事务）。"""
    location = (await session.execute(select(VppLocation).order_by(VppLocation.id).limit(1))).scalar_one_or_none()
    if location is None:
        location = VppLocation(
            service_id=settings.VPP_SERVICE_ID or str(uuid4()),
            service_name=settings.VPP_SERVICE_NAME,
            webhook_url=settings.VPP_WEBHOOK_URL,
        )
        session.add(location)
        await session.flush()
    return location


async def sync_location_and_assets(
    sessions: async_sessionmaker[AsyncSession],
    client: AppleVppClient,
    settings: ServiceSettings,
) -> dict[str, Any]:
    """校验/注册 Apple Business 位置（含 Webhook）并同步设备可分配应用资产。"""
    token_info = client.token_provider.get()

    async with sessions() as session:
        location = await get_or_init_location(session, settings)
        loc_id = location.id
        service_id = settings.VPP_SERVICE_ID or location.service_id
        service_name = settings.VPP_SERVICE_NAME or location.service_name
        existing_uid = location.apple_uid
        await session.commit()

    async def _record_sync_error(err: str) -> None:
        async with sessions() as err_session:
            row = await err_session.get(VppLocation, loc_id)
            if row is not None:
                row.last_error = err
                await err_session.commit()

    try:
        # 1. 查询当前 client/config（事务外调用 Apple）
        config_data, _ = await client.get_client_config()
        uid = str(config_data.get("uId") or "").strip()
        if not uid:
            raise VppError("Apple client/config 缺少 uId", error_code="missing_uid")
        if existing_uid and existing_uid != uid:
            raise VppError(
                f"Apple 位置 ID 不匹配（已绑定 {existing_uid}，当前令牌为 {uid}）",
                error_code="uid_mismatch",
            )

        mdm_info = config_data.get("mdmInfo")
        remote_id = mdm_info.get("id") if isinstance(mdm_info, dict) else None
        remote_webhook = config_data.get("notificationUrl")
        remote_types = set(config_data.get("subscribedNotificationTypes") or [])

        if remote_id and remote_id != service_id:
            raise VppError(
                f"该 Apple Business 位置已由其他服务管理 (mdmInfo.id={remote_id})，请使用专属位置的内容令牌",
                error_code="service_owned_by_other",
            )

        desired_webhook = settings.VPP_WEBHOOK_URL
        desired_secret = settings.VPP_WEBHOOK_SECRET
        desired_types = set(WEBHOOK_NOTIFICATION_TYPES) if desired_webhook else set()

        needs_register = (
            remote_id != service_id
            or (desired_webhook and remote_webhook != desired_webhook)
            or (desired_webhook and not desired_types.issubset(remote_types))
        )

        if needs_register:
            if desired_webhook and not desired_secret:
                raise VppError(
                    "配置 VPP_WEBHOOK_URL 时必须同时配置 VPP_WEBHOOK_SECRET",
                    error_code="webhook_secret_missing",
                )
            config_data, _ = await client.update_client_config(
                service_id=service_id,
                service_name=service_name,
                notification_url=desired_webhook,
                notification_auth_token=desired_secret if desired_webhook else None,
                notification_types=WEBHOOK_NOTIFICATION_TYPES if desired_webhook else None,
            )
            remote_webhook = config_data.get("notificationUrl")
            remote_types = set(config_data.get("subscribedNotificationTypes") or [])

        # 2. 分页拉取全部设备可分配应用资产（事务外调用 Apple）
        synced_assets: list[dict[str, Any]] = []
        page_index = 0
        while True:
            page_data, _ = await client.get_assets(page_index=page_index)
            if str(page_data.get("uId") or "") != uid:
                raise VppError("分页同步过程中 Apple 位置 ID 发生变化", error_code="uid_mismatch")
            assets = page_data.get("assets")
            if not isinstance(assets, list):
                raise VppError("Apple assets 响应格式无效", retryable=True, error_code="invalid_assets")
            for asset in assets:
                if not isinstance(asset, dict):
                    continue
                adam_id = str(asset.get("adamId") or "").strip()
                pricing_param = str(asset.get("pricingParam") or "").strip()
                if not adam_id.isdigit() or pricing_param not in ("STDQ", "PLUS"):
                    continue
                synced_assets.append(
                    {
                        "adam_id": adam_id,
                        "pricing_param": pricing_param,
                        "device_assignable": asset.get("deviceAssignable") is True,
                        "revocable": asset.get("revocable") is True,
                        "available_count": max(0, int(asset.get("availableCount") or 0)),
                        "assigned_count": max(0, int(asset.get("assignedCount") or 0)),
                    }
                )
            next_idx = extract_next_page(page_data, page_index)
            if next_idx is None:
                break
            page_index = next_idx
    except VppError as exc:
        await _record_sync_error(str(exc))
        raise

    # 3. 单次短事务写入位置状态与应用资产
    now = _now()
    async with sessions() as session:
        location = await session.get(VppLocation, loc_id)
        location.apple_uid = uid
        location.service_id = service_id
        location.service_name = service_name
        location.organization_name = token_info.organization_name
        location.token_expires_at = token_info.expires_at
        location.client_registered = True
        location.webhook_url = remote_webhook
        location.subscribed_notifications = sorted(remote_types)
        location.last_sync_at = now
        location.last_error = None

        existing_rows = (await session.execute(select(VppApp))).scalars().all()
        by_key = {(app.adam_id, app.pricing_param): app for app in existing_rows}
        created_count = 0
        updated_count = 0
        for item in synced_assets:
            key = (item["adam_id"], item["pricing_param"])
            if key in by_key:
                app = by_key[key]
                app.device_assignable = item["device_assignable"]
                app.revocable = item["revocable"]
                app.available_count = item["available_count"]
                app.assigned_count = item["assigned_count"]
                app.last_sync_at = now
                updated_count += 1
            else:
                session.add(
                    VppApp(
                        adam_id=item["adam_id"],
                        pricing_param=item["pricing_param"],
                        name=f"App {item['adam_id']}",
                        device_assignable=item["device_assignable"],
                        revocable=item["revocable"],
                        available_count=item["available_count"],
                        assigned_count=item["assigned_count"],
                        last_sync_at=now,
                    )
                )
                created_count += 1
        await session.commit()

    return {
        "apple_uid": uid,
        "service_id": service_id,
        "organization_name": token_info.organization_name,
        "token_expires_at": token_info.expires_at.isoformat(),
        "webhook_url": remote_webhook,
        "subscribed_notifications": sorted(remote_types),
        "assets_total": len(synced_assets),
        "created": created_count,
        "updated": updated_count,
    }


async def update_app_metadata(
    session: AsyncSession,
    app_id: int,
    *,
    name: Optional[str] = None,
    active: Optional[bool] = None,
    bundle_id: Optional[str] = None,
    package_url: Optional[str] = None,
    package_version: Optional[str] = None,
    package_sha256: Optional[str] = None,
) -> VppApp:
    """更新应用名称、启停状态及正式包（清单或直链）元数据。"""
    app = await session.get(VppApp, app_id)
    if app is None:
        raise VppBusinessError("应用不存在", status_code=404)

    new_url = package_url if package_url is not None else app.package_url
    new_ver = package_version if package_version is not None else app.package_version
    new_sha = package_sha256 if package_sha256 is not None else app.package_sha256
    if is_manifest_url(new_url):
        # 清单模式下直链版本和摘要由桌面端随任务快照提交
        new_ver = None
        new_sha = None
    try:
        validate_package_metadata(new_ver, new_url, new_sha)
    except ValueError as exc:
        raise VppBusinessError(str(exc), status_code=400) from None

    if name is not None:
        app.name = name.strip() or app.name
    if active is not None:
        app.active = active
    if bundle_id is not None:
        app.bundle_id = bundle_id.strip() or None
    app.package_url = new_url.strip() if isinstance(new_url, str) and new_url.strip() else None
    app.package_version = new_ver.strip() if isinstance(new_ver, str) and new_ver.strip() else None
    app.package_sha256 = new_sha.strip().lower() if isinstance(new_sha, str) and new_sha.strip() else None
    await session.commit()
    await session.refresh(app)
    return app


def _resolve_task_package(
    app: VppApp, operation: str, package_snapshot: Optional[dict[str, Any]]
) -> tuple[Optional[str], Optional[str], Optional[str], Optional[str], Optional[str]]:
    """为新任务锁定包快照 (manifest_url, version, url, sha256, bundle_id)。"""
    if operation != "assign":
        return None, None, None, None, app.bundle_id
    if not is_manifest_url(app.package_url):
        if package_snapshot is not None:
            raise VppBusinessError("应用当前未使用清单地址，请重新拉取应用配置", status_code=400)
        return None, app.package_version, app.package_url, app.package_sha256, app.bundle_id
    if package_snapshot is None:
        return app.package_url, None, None, None, app.bundle_id
    try:
        ver, url, sha, bundle = validate_manifest_snapshot(
            package_snapshot, app.package_url, app.adam_id, app.bundle_id
        )
    except ValueError as exc:
        raise VppBusinessError(str(exc), status_code=400) from None
    return app.package_url, ver, url, sha, bundle


async def create_license_task(
    session: AsyncSession,
    settings: ServiceSettings,
    *,
    app_id: int,
    serial_number: str,
    request_key: str,
    operation: str,
    station_id: Optional[str] = None,
    device_imei: Optional[str] = None,
    package_snapshot: Optional[dict[str, Any]] = None,
) -> tuple[VppTask, bool]:
    """幂等创建异步许可任务（不调用 Apple，毫秒级返回）。返回 (task, created)。"""
    if operation not in ("assign", "revoke"):
        raise VppBusinessError("operation 必须是 assign 或 revoke", status_code=400)
    try:
        sn = normalize_serial(serial_number)
        imei = normalize_imei(device_imei)
    except ValueError as exc:
        raise VppBusinessError(str(exc), status_code=400) from None

    req_key = str(request_key or "").strip()
    if not req_key or len(req_key) > 128:
        raise VppBusinessError("request_key 无效", status_code=400)

    app = await session.get(VppApp, app_id)
    if app is None or not app.active or not app.device_assignable:
        raise VppBusinessError("应用不存在、已停用或不支持设备许可，请先同步资产", status_code=400)
    if operation == "revoke" and not app.revocable:
        raise VppBusinessError("该应用不支持回收许可", status_code=400)

    existing = (
        await session.execute(select(VppTask).where(VppTask.request_key == req_key).limit(1))
    ).scalar_one_or_none()
    if existing is not None:
        if existing.app_id != app_id or existing.serial_number != sn or existing.operation != operation:
            raise VppBusinessError("同一 request_key 不能用于不同的设备或操作", status_code=409)
        if imei and not existing.device_imei and existing.status in PENDING_TASK_STATUSES:
            existing.device_imei = imei
            await session.commit()
        return existing, False

    # 回收任务去重：同一设备应用若已有待处理回收任务，直接复用
    if operation == "revoke":
        pending_revoke = (
            await session.execute(
                select(VppTask)
                .where(
                    VppTask.app_id == app_id,
                    VppTask.serial_number == sn,
                    VppTask.operation == "revoke",
                    VppTask.status.in_(PENDING_TASK_STATUSES),
                )
                .order_by(VppTask.id)
                .limit(1)
            )
        ).scalar_one_or_none()
        if pending_revoke is not None:
            return pending_revoke, False

    manifest_url, pkg_ver, pkg_url, pkg_sha, bundle_id = _resolve_task_package(app, operation, package_snapshot)
    now = _now()
    task = VppTask(
        request_key=req_key,
        app_id=app_id,
        serial_number=sn,
        device_imei=imei,
        station_id=(station_id or "").strip()[:128] or None,
        operation=operation,
        status="queued",
        next_run_at=now,
        deadline_at=now + timedelta(minutes=settings.VPP_TASK_TIMEOUT_MINUTES),
        package_manifest_url=manifest_url,
        package_version=pkg_ver,
        package_url=pkg_url,
        package_sha256=pkg_sha,
        bundle_id=bundle_id,
    )
    session.add(task)
    try:
        await session.commit()
    except IntegrityError:
        await session.rollback()
        existing = (
            await session.execute(select(VppTask).where(VppTask.request_key == req_key).limit(1))
        ).scalar_one()
        return existing, False
    await session.refresh(task)
    return task, True


async def report_install_result(
    session: AsyncSession,
    task_uuid: UUID,
    *,
    success: bool,
    installed_version: Optional[str] = None,
    install_error: Optional[str] = None,
) -> VppTask:
    """桌面端 USB 安装完成后回报结果，支持幂等重报并拒绝冲突终态。"""
    task = (await session.execute(select(VppTask).where(VppTask.task_uuid == task_uuid).limit(1))).scalar_one_or_none()
    if task is None:
        raise VppBusinessError("任务不存在", status_code=404)
    if task.operation != "assign":
        raise VppBusinessError("只有分配任务支持上报安装结果", status_code=400)

    ver = (installed_version or "").strip()[:128] or None
    err = (install_error or "").strip()[:500] or None
    target_status = "installed" if success else "install_failed"

    if task.status == target_status and (task.installed_version or None) == ver:
        return task
    if task.status != "ready":
        raise VppBusinessError(f"当前任务状态 ({task.status}) 不允许上报安装结果", status_code=409)
    if success and task.package_version and ver != task.package_version:
        raise VppBusinessError(
            f"安装版本 ({ver}) 与任务锁定包版本 ({task.package_version}) 不一致", status_code=400
        )

    task.status = target_status
    task.installed_version = ver
    task.install_error = None if success else err
    task.installed_at = _now()
    await session.commit()
    await session.refresh(task)
    return task


async def retry_failed_task(
    session: AsyncSession, settings: ServiceSettings, task_uuid: UUID
) -> VppTask:
    """管理员重试失败的许可任务，重置状态回到 queued 从核对开始。"""
    task = (await session.execute(select(VppTask).where(VppTask.task_uuid == task_uuid).limit(1))).scalar_one_or_none()
    if task is None:
        raise VppBusinessError("任务不存在", status_code=404)
    if task.status != "failed":
        raise VppBusinessError("只有失败状态的任务允许重试", status_code=409)

    now = _now()
    task.status = "queued"
    task.apple_event_id = None
    task.attempts = 0
    task.verify_attempts = 0
    task.error_code = None
    task.error_message = None
    task.lease_until = None
    task.next_run_at = now
    task.deadline_at = now + timedelta(minutes=settings.VPP_TASK_TIMEOUT_MINUTES)
    task.completed_at = None
    await session.commit()
    await session.refresh(task)
    return task


async def _upsert_license(
    session: AsyncSession,
    *,
    app_id: int,
    serial_number: str,
    assigned: bool,
    task: VppTask,
    expire_days: int,
) -> VppLicense:
    """将 Apple 核实后的设备许可状态写入台账。"""
    now = _now()
    lic = (
        await session.execute(
            select(VppLicense)
            .where(VppLicense.app_id == app_id, VppLicense.serial_number == serial_number)
            .limit(1)
        )
    ).scalar_one_or_none()

    new_state = "assigned" if assigned else "revoked"
    if lic is None:
        lic = VppLicense(
            app_id=app_id,
            serial_number=serial_number,
            device_imei=task.device_imei,
            state=new_state,
            verified_at=now,
            expires_at=(now + timedelta(days=expire_days)) if (assigned and expire_days > 0) else None,
            last_event_id=task.apple_event_id,
            last_task_id=task.id,
        )
        session.add(lic)
    else:
        was_assigned = lic.state == "assigned"
        lic.state = new_state
        lic.last_task_id = task.id
        if task.apple_event_id:
            lic.last_event_id = task.apple_event_id
        if task.device_imei:
            lic.device_imei = task.device_imei
        if assigned:
            # 同一轮已分配许可重复核实不重置 7 天到期计时；新分配成功才重置
            if not was_assigned or lic.verified_at is None or task.apple_event_id is not None:
                lic.verified_at = now
                lic.expires_at = (now + timedelta(days=expire_days)) if expire_days > 0 else None
        else:
            lic.verified_at = now
            lic.expires_at = None
    return lic


async def _check_device_assignment_on_apple(
    client: AppleVppClient,
    *,
    adam_id: str,
    pricing_param: str,
    serial_number: str,
) -> tuple[bool, dict[str, Any]]:
    """带 adamId + pricingParam 过滤查询 Apple GET /assignments，确认精确许可状态。"""
    page_index = 0
    last_redacted: dict[str, Any] = {}
    while True:
        data, redacted = await client.get_assignments(
            serial_number=serial_number,
            adam_id=adam_id,
            pricing_param=pricing_param,
            page_index=page_index,
        )
        last_redacted = redacted
        if has_device_assignment(data, adam_id, pricing_param, serial_number):
            return True, last_redacted
        next_idx = extract_next_page(data, page_index)
        if next_idx is None:
            return False, last_redacted
        page_index = next_idx


async def _mark_task_error(
    sessions: async_sessionmaker[AsyncSession],
    task_id: int,
    exc: VppError,
    *,
    on_submit_network_error: bool = False,
) -> None:
    """短事务记录 Apple 调用异常，区分可重试退避与终态失败。"""
    now = _now()
    async with sessions() as session:
        task = await session.get(VppTask, task_id)
        if task is None or task.status not in PENDING_TASK_STATUSES:
            return
        task.attempts += 1
        task.error_code = exc.error_code
        task.error_message = str(exc)
        task.lease_until = None
        if exc.retryable and now < task.deadline_at:
            delay = max(exc.retry_after, _backoff(POLL_BACKOFF_SECONDS, task.attempts))
            task.next_run_at = now + timedelta(seconds=delay)
            # 提交 POST 网络超时/响应丢失时先转入 verifying 核实 Apple 实际状态，避免盲目重发 POST
            if on_submit_network_error and task.status == "queued":
                task.status = "verifying"
                task.verify_attempts = 0
        else:
            task.status = "failed"
            task.completed_at = now
        await session.commit()


async def process_single_task(
    sessions: async_sessionmaker[AsyncSession],
    client: AppleVppClient,
    settings: ServiceSettings,
    task_id: int,
) -> bool:
    """推进单个任务的一步状态机（短事务领租约 → 事务外调 Apple → 短事务落库）。"""
    now = _now()
    async with sessions() as session:
        task = (
            await session.execute(
                select(VppTask)
                .where(
                    VppTask.id == task_id,
                    VppTask.status.in_(PENDING_TASK_STATUSES),
                    or_(VppTask.lease_until.is_(None), VppTask.lease_until <= now),
                )
                .with_for_update(skip_locked=True)
            )
        ).scalar_one_or_none()
        if task is None:
            return False
        if now >= task.deadline_at:
            task.status = "failed"
            task.error_code = "timeout"
            task.error_message = f"任务在 {settings.VPP_TASK_TIMEOUT_MINUTES} 分钟内未能确认完成"
            task.lease_until = None
            task.completed_at = now
            await session.commit()
            return True

        app = await session.get(VppApp, task.app_id)
        if app is None or not app.active:
            task.status = "failed"
            task.error_code = "app_inactive"
            task.error_message = "应用不存在或已停用"
            task.lease_until = None
            task.completed_at = now
            await session.commit()
            return True

        task.lease_until = now + timedelta(seconds=LEASE_SECONDS)
        snapshot = {
            "id": task.id,
            "app_id": app.id,
            "adam_id": app.adam_id,
            "pricing_param": app.pricing_param,
            "serial_number": task.serial_number,
            "operation": task.operation,
            "status": task.status,
            "apple_event_id": task.apple_event_id,
            "attempts": task.attempts,
            "verify_attempts": task.verify_attempts,
        }
        await session.commit()

    desired_assigned = snapshot["operation"] == "assign"

    # ── Phase 1: queued -> 先查 Apple 是否已满足目标状态；不满足则提交 POST ──
    if snapshot["status"] == "queued":
        try:
            found, redacted = await _check_device_assignment_on_apple(
                client,
                adam_id=snapshot["adam_id"],
                pricing_param=snapshot["pricing_param"],
                serial_number=snapshot["serial_number"],
            )
        except VppError as exc:
            await _mark_task_error(sessions, task_id, exc)
            return True

        if found == desired_assigned:
            async with sessions() as session:
                task = await session.get(VppTask, task_id)
                if task and task.status == "queued":
                    await _upsert_license(
                        session,
                        app_id=snapshot["app_id"],
                        serial_number=snapshot["serial_number"],
                        assigned=desired_assigned,
                        task=task,
                        expire_days=settings.VPP_LICENSE_EXPIRE_DAYS,
                    )
                    task.status = "ready" if desired_assigned else "revoked"
                    task.last_apple_response = redacted
                    task.error_code = None
                    task.error_message = None
                    task.lease_until = None
                    task.completed_at = _now()
                    await session.commit()
            return True

        # 提交异步分配 / 回收
        try:
            if desired_assigned:
                resp, redacted = await client.associate_assets(
                    adam_id=snapshot["adam_id"],
                    pricing_param=snapshot["pricing_param"],
                    serial_numbers=[snapshot["serial_number"]],
                )
            else:
                resp, redacted = await client.disassociate_assets(
                    adam_id=snapshot["adam_id"],
                    pricing_param=snapshot["pricing_param"],
                    serial_numbers=[snapshot["serial_number"]],
                )
        except VppError as exc:
            await _mark_task_error(sessions, task_id, exc, on_submit_network_error=True)
            return True

        event_id = str(resp.get("eventId") or "").strip()
        if not event_id:
            await _mark_task_error(
                sessions,
                task_id,
                VppError("Apple 未返回 eventId，将转入核实", retryable=True, error_code="missing_event_id"),
                on_submit_network_error=True,
            )
            return True

        async with sessions() as session:
            task = await session.get(VppTask, task_id)
            if task and task.status == "queued":
                task.apple_event_id = event_id
                task.status = "submitted"
                task.attempts = 0
                task.last_apple_response = redacted
                task.error_code = None
                task.error_message = None
                task.lease_until = None
                task.next_run_at = _now() + timedelta(seconds=POLL_BACKOFF_SECONDS[0])
                await session.commit()
        return True

    # ── Phase 2: submitted -> Webhook 未到时的兜底轮询 GET /status ──
    if snapshot["status"] == "submitted":
        event_id = snapshot["apple_event_id"]
        if not event_id:
            async with sessions() as session:
                task = await session.get(VppTask, task_id)
                if task and task.status == "submitted":
                    task.status = "verifying"
                    task.lease_until = None
                    task.next_run_at = _now()
                    await session.commit()
            return True

        expected_type = "ASSOCIATE" if desired_assigned else "DISASSOCIATE"
        try:
            raw, _ = await client.get_event_status(event_id)
            ev = parse_event_status(raw, expected_type, client.token_provider.get().raw_token)
        except VppError as exc:
            await _mark_task_error(sessions, task_id, exc)
            return True

        async with sessions() as session:
            task = await session.get(VppTask, task_id)
            if task is None or task.status != "submitted":
                return True
            task.last_apple_response = ev.raw_redacted
            task.lease_until = None
            if ev.state == "pending":
                task.attempts += 1
                task.next_run_at = _now() + timedelta(seconds=_backoff(POLL_BACKOFF_SECONDS, task.attempts))
            elif ev.state == "complete":
                if not ev.failures:
                    task.status = "verifying"
                    task.verify_attempts = 0
                    task.next_run_at = _now()
                else:
                    # 检查失败列表里是否针对本设备且属于幂等错误码
                    dev_failure = _match_device_failure(ev.failures, snapshot["serial_number"])
                    err_code = str(dev_failure.get("errorNumber") or "") if dev_failure else ""
                    err_msg = str(dev_failure.get("errorMessage") or "Apple 事件部分失败") if dev_failure else ""
                    if dev_failure is None or is_idempotent_failure(snapshot["operation"], err_code):
                        task.status = "verifying"
                        task.verify_attempts = 0
                        task.next_run_at = _now()
                    else:
                        task.status = "failed"
                        task.error_code = err_code or "event_failure"
                        task.error_message = err_msg
                        task.completed_at = _now()
            else:
                task.status = "failed"
                task.error_code = "event_failed"
                task.error_message = f"Apple 事件执行失败 ({ev.raw_redacted.get('eventStatus')})"
                task.completed_at = _now()
            await session.commit()
        return True

    # ── Phase 3: verifying -> 调 Apple GET /assignments 最终核实落账 ──
    if snapshot["status"] == "verifying":
        try:
            found, redacted = await _check_device_assignment_on_apple(
                client,
                adam_id=snapshot["adam_id"],
                pricing_param=snapshot["pricing_param"],
                serial_number=snapshot["serial_number"],
            )
        except VppError as exc:
            await _mark_task_error(sessions, task_id, exc)
            return True

        async with sessions() as session:
            task = await session.get(VppTask, task_id)
            if task is None or task.status != "verifying":
                return True
            task.last_apple_response = redacted
            task.lease_until = None
            if found == desired_assigned:
                await _upsert_license(
                    session,
                    app_id=snapshot["app_id"],
                    serial_number=snapshot["serial_number"],
                    assigned=desired_assigned,
                    task=task,
                    expire_days=settings.VPP_LICENSE_EXPIRE_DAYS,
                )
                task.status = "ready" if desired_assigned else "revoked"
                task.error_code = None
                task.error_message = None
                task.completed_at = _now()
            elif task.verify_attempts + 1 >= MAX_VERIFY_ATTEMPTS:
                # 多次核实未生效：清掉旧事件，回到 queued 重新走一遍
                task.status = "queued"
                task.apple_event_id = None
                task.verify_attempts = 0
                task.next_run_at = _now() + timedelta(seconds=5)
            else:
                task.verify_attempts += 1
                task.next_run_at = _now() + timedelta(seconds=_backoff(VERIFY_BACKOFF_SECONDS, task.verify_attempts))
            await session.commit()
        return True

    return False


def _match_device_failure(failures: list[dict[str, Any]], serial_number: str) -> Optional[dict[str, Any]]:
    """从 Apple failures 列表中匹配对应设备序列号的失败条目。"""
    for item in failures:
        if not isinstance(item, dict):
            continue
        serials = item.get("serialNumbers")
        if isinstance(serials, list):
            if any(str(s).upper() == serial_number for s in serials):
                return item
        elif str(item.get("serialNumber") or "").upper() == serial_number:
            return item
        elif len(failures) == 1 and not serials and not item.get("serialNumber"):
            return item
    return None


async def process_batch_revokes(
    sessions: async_sessionmaker[AsyncSession],
    client: AppleVppClient,
    settings: ServiceSettings,
) -> int:
    """按应用分组，将待处理的 queued 回收任务合并为批量 POST /assets/disassociate（每批最多 100 台）。"""
    now = _now()
    batch_size = settings.VPP_REVOKE_BATCH_SIZE

    async with sessions() as session:
        rows = (
            await session.execute(
                select(VppTask)
                .where(
                    VppTask.operation == "revoke",
                    VppTask.status == "queued",
                    VppTask.next_run_at <= now,
                    or_(VppTask.lease_until.is_(None), VppTask.lease_until <= now),
                )
                .order_by(VppTask.app_id, VppTask.next_run_at, VppTask.id)
                .limit(batch_size)
                .with_for_update(skip_locked=True)
            )
        ).scalars().all()
        if not rows:
            return 0

        app_ids = {t.app_id for t in rows}
        apps = {
            a.id: a
            for a in (await session.execute(select(VppApp).where(VppApp.id.in_(app_ids)))).scalars().all()
        }
        grouped: dict[int, list[dict[str, Any]]] = defaultdict(list)
        for task in rows:
            app = apps.get(task.app_id)
            if app is None or not app.active or not app.revocable:
                task.status = "failed"
                task.error_code = "app_not_revocable"
                task.error_message = "应用已停用或不支持回收"
                task.completed_at = now
                continue
            task.lease_until = now + timedelta(seconds=LEASE_SECONDS)
            grouped[task.app_id].append(
                {
                    "id": task.id,
                    "serial_number": task.serial_number,
                    "adam_id": app.adam_id,
                    "pricing_param": app.pricing_param,
                }
            )
        await session.commit()

    processed = 0
    for app_id, items in grouped.items():
        # 按 serial_number 去重，避免单次 Apple 请求中出现重复序列号
        serials = list(dict.fromkeys(item["serial_number"] for item in items))
        adam_id = items[0]["adam_id"]
        pricing_param = items[0]["pricing_param"]
        task_ids = [item["id"] for item in items]

        try:
            resp, redacted = await client.disassociate_assets(
                adam_id=adam_id, pricing_param=pricing_param, serial_numbers=serials
            )
            event_id = str(resp.get("eventId") or "").strip()
            if not event_id:
                raise VppError("批量回收未返回 eventId", retryable=True, error_code="missing_event_id")
        except VppError as exc:
            for tid in task_ids:
                await _mark_task_error(sessions, tid, exc, on_submit_network_error=True)
            processed += len(task_ids)
            continue

        async with sessions() as session:
            tasks = (await session.execute(select(VppTask).where(VppTask.id.in_(task_ids)))).scalars().all()
            for task in tasks:
                if task.status == "queued":
                    task.apple_event_id = event_id
                    task.status = "submitted"
                    task.attempts = 0
                    task.last_apple_response = redacted
                    task.error_code = None
                    task.error_message = None
                    task.lease_until = None
                    task.next_run_at = _now() + timedelta(seconds=POLL_BACKOFF_SECONDS[0])
            await session.commit()
        processed += len(task_ids)

    return processed


async def drain_due_tasks(
    sessions: async_sessionmaker[AsyncSession],
    client: AppleVppClient,
    settings: ServiceSettings,
    *,
    limit: int = 30,
) -> int:
    """定时扫描所有到期任务：批量提交回收 + 推进分配/轮询/核实。"""
    total = await process_batch_revokes(sessions, client, settings)

    now = _now()
    async with sessions() as session:
        due_ids = list(
            (
                await session.execute(
                    select(VppTask.id)
                    .where(
                        VppTask.status.in_(PENDING_TASK_STATUSES),
                        ~and_(VppTask.operation == "revoke", VppTask.status == "queued"),
                        VppTask.next_run_at <= now,
                        or_(VppTask.lease_until.is_(None), VppTask.lease_until <= now),
                    )
                    .order_by(VppTask.next_run_at, VppTask.id)
                    .limit(limit)
                )
            ).scalars().all()
        )

    for task_id in due_ids:
        if await process_single_task(sessions, client, settings, task_id):
            total += 1
    return total


async def enqueue_expired_licenses(
    session: AsyncSession, settings: ServiceSettings, *, batch_limit: int = 200
) -> int:
    """扫描到期且可回收的已分配许可，生成确定性幂等回收任务。"""
    if settings.VPP_LICENSE_EXPIRE_DAYS <= 0:
        return 0
    now = _now()
    rows = (
        await session.execute(
            select(VppLicense, VppApp)
            .join(VppApp, VppLicense.app_id == VppApp.id)
            .where(
                VppLicense.state == "assigned",
                VppLicense.expires_at.is_not(None),
                VppLicense.expires_at <= now,
                VppApp.active.is_(True),
                VppApp.revocable.is_(True),
                VppApp.device_assignable.is_(True),
            )
            .order_by(VppLicense.expires_at, VppLicense.id)
            .limit(batch_limit)
        )
    ).all()

    enqueued = 0
    for lic, app in rows:
        exp_key = str(uuid5(NAMESPACE_URL, f"{EXPIRATION_STATION}:{lic.id}:{lic.verified_at}"))
        try:
            _, created = await create_license_task(
                session,
                settings,
                app_id=app.id,
                serial_number=lic.serial_number,
                request_key=exp_key,
                operation="revoke",
                station_id=EXPIRATION_STATION,
                device_imei=lic.device_imei,
            )
            if created:
                enqueued += 1
        except VppBusinessError as exc:
            logger.warning("到期许可暂未入队 license_id=%s reason=%s", lic.id, exc)
    return enqueued


async def handle_webhook(
    session: AsyncSession, payload: dict[str, Any]
) -> dict[str, Any]:
    """处理 Apple VPP v2 Webhook 回调（幂等去重 + 唤醒对应异步任务）。"""
    notification_id = str(payload.get("notificationId") or uuid4())
    notification_type = str(payload.get("notificationType") or "UNKNOWN")
    apple_uid = str(payload.get("uId") or "").strip() or None
    inner = payload.get("notification") if isinstance(payload.get("notification"), dict) else {}
    event_id = str(inner.get("eventId") or "").strip() or None
    result = str(inner.get("result") or "").upper() or None
    redacted = redact_payload(payload)

    event_row = VppWebhookEvent(
        notification_id=notification_id,
        notification_type=notification_type,
        apple_uid=apple_uid,
        apple_event_id=event_id,
        result=result,
        payload=redacted,
        processed=False,
    )
    session.add(event_row)
    try:
        await session.flush()
    except IntegrityError:
        await session.rollback()
        return {"status": "duplicate", "notification_id": notification_id, "task_ids": []}

    # TEST_NOTIFICATION：Apple 注册 webhookUrl 时发送的连通性探测
    if notification_type == "TEST_NOTIFICATION":
        event_row.processed = True
        await session.commit()
        return {"status": "ok", "type": "TEST_NOTIFICATION", "task_ids": []}

    # 校验 uId（若本地已绑定位置，则拒绝陌生位置的回调）
    location = (await session.execute(select(VppLocation).order_by(VppLocation.id).limit(1))).scalar_one_or_none()
    if location and location.apple_uid and apple_uid and location.apple_uid != apple_uid:
        logger.warning("忽略不匹配的 Apple Webhook uId=%s (expected=%s)", apple_uid, location.apple_uid)
        await session.commit()
        return {"status": "ignored_uid_mismatch", "task_ids": []}

    triggered_task_ids: list[int] = []
    trigger_asset_sync = notification_type == "ASSET_COUNT"

    if notification_type == "ASSET_MANAGEMENT" and event_id:
        tasks = (
            await session.execute(
                select(VppTask).where(
                    VppTask.apple_event_id == event_id,
                    VppTask.status == "submitted",
                )
            )
        ).scalars().all()

        err_obj = inner.get("error") if isinstance(inner.get("error"), dict) else {}
        err_code = str(err_obj.get("errorNumber") or "").strip() or None
        err_msg = str(err_obj.get("errorMessage") or "").strip() or None
        now = _now()

        for task in tasks:
            task.last_apple_response = redacted
            task.lease_until = None
            if result == "SUCCESS":
                task.status = "verifying"
                task.verify_attempts = 0
                task.next_run_at = now
                triggered_task_ids.append(task.id)
            elif result == "FAILURE":
                if is_idempotent_failure(task.operation, err_code):
                    task.status = "verifying"
                    task.verify_attempts = 0
                    task.next_run_at = now
                    triggered_task_ids.append(task.id)
                else:
                    task.status = "failed"
                    task.error_code = err_code or "webhook_failure"
                    task.error_message = err_msg or "Apple Webhook 报告执行失败"
                    task.completed_at = now
            else:
                # 未知 result 值保守转入 verify
                task.status = "verifying"
                task.verify_attempts = 0
                task.next_run_at = now
                triggered_task_ids.append(task.id)

    event_row.processed = True
    await session.commit()
    return {
        "status": "ok",
        "type": notification_type,
        "event_id": event_id,
        "task_ids": triggered_task_ids,
        "trigger_asset_sync": trigger_asset_sync,
    }
