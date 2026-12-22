"""独立异步推送质检报告到 ERP，使用用户名/密码 RSA+JWT 认证并保持与现有 ERP 报文格式一致。"""

import logging
from datetime import UTC, datetime, timedelta
from math import ceil
from typing import Optional
from uuid import UUID

import httpx
from fastapi import HTTPException
from redis.asyncio import Redis
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import ServiceSettings
from app.models import Device, ErpSyncJob, Inspection
from app.services.erp_auth import (
    ErpAuthError,
    clear_cached_erp_token,
    get_cached_erp_token,
    is_erp_unauthorized_response,
)

MAX_ATTEMPTS = 8
BATCH_SIZE = 20
logger = logging.getLogger(__name__)


def build_erp_report_payload(inspection_report: dict, device_imei: Optional[str]) -> dict:
    """构造与现有 iOS 直传 ERP 完全一致的三段式 JSON：imei、content、report。"""
    imei = inspection_report.get("imei") or device_imei or ""
    content = inspection_report.get("content")
    if not isinstance(content, dict):
        content = {}
    report = inspection_report.get("report")
    if not isinstance(report, dict):
        report = {}
    return {
        "imei": imei,
        "content": content,
        "report": report,
    }


async def claim_erp_jobs(session: AsyncSession, batch_size: int = BATCH_SIZE) -> list[dict]:
    """短事务领取待同步或租约过期的任务，并取出推送所需数据后立即释放行锁。"""
    now = datetime.now(UTC)
    query = select(ErpSyncJob).where(or_(
        (ErpSyncJob.status == "pending") & (ErpSyncJob.next_retry_at <= now),
        (ErpSyncJob.status == "running") & (ErpSyncJob.lease_until <= now),
    )).order_by(ErpSyncJob.next_retry_at, ErpSyncJob.id).limit(batch_size).with_for_update(skip_locked=True)

    claimed_rows: list[tuple[int, int, int]] = []
    async with session.begin():
        jobs = list(await session.scalars(query))
        if not jobs:
            return []
        for job in jobs:
            job.status = "running"
            job.retry_count += 1
            job.lease_until = now + timedelta(minutes=2)
            claimed_rows.append((job.id, job.inspection_id, job.retry_count))

        inspection_ids = [row[1] for row in claimed_rows]
        details = await session.execute(
            select(Inspection.id, Inspection.uuid, Inspection.report, Device.imei)
            .join(Device, Device.id == Inspection.device_id)
            .where(Inspection.id.in_(inspection_ids))
        )
        detail_map = {row.id: row for row in details}

    items = []
    for job_id, inspection_id, attempt in claimed_rows:
        row = detail_map.get(inspection_id)
        if row is None:
            items.append({"job_id": job_id, "attempt": attempt, "missing": True})
            continue
        items.append({
            "job_id": job_id,
            "attempt": attempt,
            "missing": False,
            "inspection_uuid": row.uuid,
            "payload": build_erp_report_payload(row.report, row.imei),
        })
    return items


async def _record_result(
    session: AsyncSession,
    job_id: int,
    attempt: int,
    *,
    ok: bool,
    http_status: Optional[int] = None,
    error: Optional[str] = None,
) -> None:
    """校验领取代次后在独立短事务中回写同步结果，避免旧任务覆盖新重试。"""
    now = datetime.now(UTC)
    async with session.begin():
        job = await session.scalar(
            select(ErpSyncJob).where(ErpSyncJob.id == job_id, ErpSyncJob.status == "running").with_for_update()
        )
        if not job or job.retry_count != attempt:
            return
        job.http_status = http_status
        job.lease_until = None
        if ok:
            job.status = "synced"
            job.synced_at = now
            job.last_error = None
        else:
            job.last_error = (error or "unknown_error")[:200]
            job.status = "failed" if job.retry_count >= MAX_ATTEMPTS else "pending"
            job.next_retry_at = now + timedelta(seconds=min(3600, 2 ** job.retry_count))
            logger.warning(
                "ERP 质检报告同步失败 job_id=%s status=%s attempt=%s http=%s error=%s",
                job.id, job.status, job.retry_count, http_status, job.last_error,
            )


async def drain_erp_sync(
    session: AsyncSession,
    settings: ServiceSettings,
    client: Optional[httpx.AsyncClient] = None,
    cache: Optional[Redis] = None,
    batch_size: int = BATCH_SIZE,
) -> int:
    """在数据库事务外通过 ERP JWT 认证推送质检报告；未配置 ERP 凭据时跳过不消费。"""
    if not settings.erp_sync_enabled or not settings.erp_report_url:
        return 0
    jobs = await claim_erp_jobs(session, batch_size=batch_size)
    if not jobs:
        return 0

    synced = 0
    owns_client = client is None
    http = client or httpx.AsyncClient(timeout=settings.ERP_SYNC_TIMEOUT_SECONDS)
    token: Optional[str] = None
    try:
        for item in jobs:
            if item["missing"]:
                await _record_result(session, item["job_id"], item["attempt"], ok=False, error="inspection_not_found")
                continue
            try:
                if token is None:
                    token = await get_cached_erp_token(
                        settings.ERP_BASE_URL, settings.ERP_USERNAME, settings.ERP_PASSWORD, http, cache=cache
                    )
                headers = {"Content-Type": "application/json", "Authorization": f"Bearer {token}"}
                response = await http.post(settings.erp_report_url, json=item["payload"], headers=headers)
                if is_erp_unauthorized_response(response.status_code, response.text):
                    await clear_cached_erp_token(cache)
                    token = await get_cached_erp_token(
                        settings.ERP_BASE_URL,
                        settings.ERP_USERNAME,
                        settings.ERP_PASSWORD,
                        http,
                        cache=cache,
                        force_refresh=True,
                    )
                    headers["Authorization"] = f"Bearer {token}"
                    response = await http.post(settings.erp_report_url, json=item["payload"], headers=headers)

                if 200 <= response.status_code < 300 and not is_erp_unauthorized_response(
                    response.status_code, response.text
                ):
                    await _record_result(
                        session, item["job_id"], item["attempt"], ok=True, http_status=response.status_code
                    )
                    synced += 1
                else:
                    await _record_result(
                        session,
                        item["job_id"],
                        item["attempt"],
                        ok=False,
                        http_status=response.status_code,
                        error=f"http_{response.status_code}",
                    )
            except ErpAuthError as error:
                token = None
                await _record_result(session, item["job_id"], item["attempt"], ok=False, error=f"auth:{error}")
            except Exception as error:
                await _record_result(
                    session, item["job_id"], item["attempt"], ok=False, error=type(error).__name__
                )
    finally:
        if owns_client:
            await http.aclose()
    return synced


async def erp_sync_overview(
    session: AsyncSession,
    status: Optional[str] = None,
    limit: int = 80,
    page: int = 1,
) -> dict:
    """查看 ERP 同步各状态汇总以及按需分页列出指定状态的明细任务（缺省 limit=80, page=1）。"""
    counts_rows = await session.execute(select(
        ErpSyncJob.status,
        func.count().label("count"),
        func.min(ErpSyncJob.created_at).label("oldest"),
    ).group_by(ErpSyncJob.status))
    summary = [dict(row) for row in counts_rows.mappings()]

    query = (
        select(
            Inspection.uuid.label("inspection_id"),
            Device.uuid.label("device_id"),
            Device.imei,
            Device.serial_number,
            Device.marketing_name,
            Inspection.grade,
            ErpSyncJob.status,
            ErpSyncJob.retry_count,
            ErpSyncJob.http_status,
            ErpSyncJob.last_error,
            ErpSyncJob.next_retry_at,
            ErpSyncJob.synced_at,
            ErpSyncJob.created_at,
        )
        .join(Inspection, Inspection.id == ErpSyncJob.inspection_id)
        .join(Device, Device.id == Inspection.device_id)
    )
    if status and status != "all":
        query = query.where(ErpSyncJob.status == status)
        total = int(sum(row["count"] for row in summary if row["status"] == status))
    elif status is None:
        query = query.where(ErpSyncJob.status.in_(["pending", "running", "failed"]))
        total = int(sum(row["count"] for row in summary if row["status"] in ("pending", "running", "failed")))
    else:
        total = int(sum(row["count"] for row in summary))
    total_pages = ceil(total / limit) if total > 0 else 0
    offset = (page - 1) * limit
    rows = list((await session.execute(query.order_by(ErpSyncJob.id.desc()).offset(offset).limit(limit + 1))).mappings().all())
    has_more = len(rows) > limit
    return {
        "summary": summary,
        "items": [dict(row) for row in rows[:limit]],
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
        "has_more": has_more,
    }


async def retry_erp_sync(session: AsyncSession, inspection_uuid: UUID) -> dict:
    """运维手动将失败或待重试的质检报告同步任务重置为立即重试。"""
    now = datetime.now(UTC)
    async with session.begin():
        row = await session.execute(
            select(ErpSyncJob)
            .join(Inspection, Inspection.id == ErpSyncJob.inspection_id)
            .where(Inspection.uuid == inspection_uuid)
            .with_for_update()
        )
        job = row.scalar_one_or_none()
        if not job:
            raise HTTPException(404, "同步任务不存在")
        if job.status == "synced":
            return {"inspection_id": inspection_uuid, "status": "synced", "requeued": False}
        job.status = "pending"
        job.retry_count = 0
        job.lease_until = None
        job.last_error = None
        job.next_retry_at = now
    return {"inspection_id": inspection_uuid, "status": "pending", "requeued": True}
