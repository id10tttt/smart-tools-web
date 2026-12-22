"""仅内部授权访问的设备查询，历史列表不加载原始 JSON。"""

from datetime import datetime
from typing import Optional
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import func, or_, select, tuple_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import defer

from app.models import Attachment, Device, ErpSyncJob, Inspection, OutboxEvent, Snapshot
from app.models.device_identifier import Identity
from app.models.device_inspection import InspectionItem
from app.services.device_identity import find_identifiers


def profile(device: Device, sources: bool = False) -> dict:
    """返回外部主档字段，保留 UUID，隐藏内部关联编号。"""
    hidden = {"id", "latest_snapshot_id", "latest_inspection_id"}
    if not sources:
        hidden.add("field_sources")
    data = {c.name: getattr(device, c.name) for c in Device.__table__.columns if c.name not in hidden}
    if device.battery_capacity is not None:
        data["battery_capacity"] = float(device.battery_capacity)
    return data


async def get_profile(session: AsyncSession, uuid: UUID, sources: bool = False) -> dict:
    """按公开编号读取主档，并按需返回各字段来源。"""
    row = await session.scalar(select(Device).where(Device.uuid == uuid))
    if not row:
        raise HTTPException(404, "设备不存在")
    return profile(row, sources)


async def resolve(session: AsyncSession, entries: list[Identity]) -> list:
    """按原始顺序返回主档，多个标识必须同时命中同一设备。"""
    groups = [entry.keys() for entry in entries]
    identifiers = await find_identifiers(session, set().union(*groups))
    owners = {(i.namespace, i.identifier_type, i.identifier_value): i.device_id for i in identifiers}
    ids = []
    for keys in groups:
        matches = {owners.get(key) for key in keys}
        ids.append(matches.pop() if len(matches) == 1 else None)
    rows = await session.scalars(select(Device).options(defer(Device.field_sources)).where(
        Device.id.in_(set(ids) - {None})))
    devices = {row.id: profile(row) for row in rows}
    return [devices.get(device_id) for device_id in ids]


async def detail(session: AsyncSession, model, uuid: UUID) -> dict:
    """返回指定快照或质检，关联信息使用公开编号。"""
    record = await session.scalar(select(model).where(model.uuid == uuid))
    if not record:
        raise HTTPException(404, "记录不存在")
    hidden = {"id", "device_id", "snapshot_id", "payload_hash"}
    data = {c.name: getattr(record, c.name) for c in model.__table__.columns if c.name not in hidden}
    data["device_id"] = await session.scalar(select(Device.uuid).where(Device.id == record.device_id))
    if model is Inspection:
        data["snapshot_status"] = record.snapshot_status
        data["items_status"] = await session.scalar(select(OutboxEvent.status).where(
            OutboxEvent.event_type == Inspection.__tablename__, OutboxEvent.aggregate_id == record.id,
            OutboxEvent.revision == 1))
        items = await session.scalars(select(InspectionItem).where(
            InspectionItem.inspection_id == record.id).order_by(InspectionItem.sequence))
        data["items"] = [item.model_dump(exclude={"id", "inspection_id"}) for item in items]
        if not data["items_status"]:
            data["items_status"] = "done" if data["items"] else "unknown"
    if model is Inspection and record.snapshot_id:
        data["snapshot_id"] = await session.scalar(select(Snapshot.uuid).where(Snapshot.id == record.snapshot_id))
    if model is Inspection:
        sync_job = await session.scalar(select(ErpSyncJob).where(ErpSyncJob.inspection_id == record.id))
        if sync_job:
            data["erp_sync"] = {
                "status": sync_job.status,
                "retry_count": sync_job.retry_count,
                "http_status": sync_job.http_status,
                "synced_at": sync_job.synced_at,
                "last_error": sync_job.last_error,
            }
        else:
            data["erp_sync"] = None
    return data


async def find_by_identity(session: AsyncSession, identity: Identity, sources: bool = False) -> tuple[Device, dict]:
    """按 IMEI 或 SN 直接定位设备记录，未命中返回 404。"""
    identifiers = await find_identifiers(session, identity.keys())
    owners = {(i.namespace, i.identifier_type, i.identifier_value): i.device_id for i in identifiers}
    matches = {owners.get(key) for key in identity.keys()}
    device_id = matches.pop() if len(matches) == 1 else None
    if device_id is None:
        raise HTTPException(404, "设备不存在")
    row = await session.scalar(select(Device).where(Device.id == device_id))
    if not row:
        raise HTTPException(404, "设备不存在")
    return row, profile(row, sources)


async def device_counts(session: AsyncSession, device_id: int) -> dict:
    """汇总设备的快照、质检和有效附件数量。"""
    snapshots_count = await session.scalar(
        select(func.count()).select_from(Snapshot).where(Snapshot.device_id == device_id)
    )
    inspections_count = await session.scalar(
        select(func.count()).select_from(Inspection).where(Inspection.device_id == device_id)
    )
    attachments_count = await session.scalar(
        select(func.count()).select_from(Attachment).where(
            Attachment.device_id == device_id, Attachment.deleted_at.is_(None)
        )
    )
    return {
        "snapshots_count": snapshots_count or 0,
        "inspections_count": inspections_count or 0,
        "attachments_count": attachments_count or 0,
    }


async def list_devices(
    session: AsyncSession,
    *,
    limit: int = 30,
    cursor: Optional[str] = None,
    q: Optional[str] = None,
    grade: Optional[str] = None,
    erp_status: Optional[str] = None,
) -> dict:
    """按创建时间倒序分页返回设备列表，附带附件数、质检数与最新 ERP 同步状态。"""
    query = select(Device).options(defer(Device.field_sources))
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        query = query.where(or_(
            Device.imei.ilike(pattern),
            Device.imei2.ilike(pattern),
            Device.serial_number.ilike(pattern),
            Device.marketing_name.ilike(pattern),
            Device.product_name.ilike(pattern),
            Device.sku.ilike(pattern),
        ))
    if grade:
        query = query.where(Device.latest_grade == grade)
    if erp_status:
        query = query.join(ErpSyncJob, ErpSyncJob.inspection_id == Device.latest_inspection_id).where(
            ErpSyncJob.status == erp_status
        )
    if cursor:
        try:
            stamp, row_id = cursor.split("|")
            before = datetime.fromisoformat(stamp)
            if not before.tzinfo or not 0 < int(row_id) < 2**63:
                raise ValueError
        except ValueError as error:
            raise HTTPException(422, "游标无效") from error
        query = query.where(tuple_(Device.created_at, Device.id) < (before, int(row_id)))

    rows = list(await session.scalars(
        query.order_by(Device.created_at.desc(), Device.id.desc()).limit(limit + 1)
    ))
    following = None
    if len(rows) > limit:
        last = rows[limit - 1]
        following = f"{last.created_at.isoformat()}|{last.id}"
    page = rows[:limit]
    if not page:
        return {"items": [], "next_cursor": None}

    device_ids = [d.id for d in page]
    latest_insp_ids = [d.latest_inspection_id for d in page if d.latest_inspection_id]

    insp_counts = dict((await session.execute(
        select(Inspection.device_id, func.count()).where(Inspection.device_id.in_(device_ids)).group_by(Inspection.device_id)
    )).all())
    att_counts = dict((await session.execute(
        select(Attachment.device_id, func.count())
        .where(Attachment.device_id.in_(device_ids), Attachment.deleted_at.is_(None))
        .group_by(Attachment.device_id)
    )).all())
    erp_map = {}
    if latest_insp_ids:
        sync_rows = await session.execute(
            select(
                ErpSyncJob.inspection_id,
                ErpSyncJob.status,
                ErpSyncJob.synced_at,
                ErpSyncJob.last_error,
            ).where(ErpSyncJob.inspection_id.in_(latest_insp_ids))
        )
        erp_map = {r.inspection_id: r for r in sync_rows}

    insp_uuid_map = {}
    if latest_insp_ids:
        insp_uuid_map = dict((await session.execute(
            select(Inspection.id, Inspection.uuid).where(Inspection.id.in_(latest_insp_ids))
        )).all())

    items = []
    for row in page:
        item = profile(row, sources=False)
        item["inspections_count"] = insp_counts.get(row.id, 0)
        item["attachments_count"] = att_counts.get(row.id, 0)
        item["latest_inspection_uuid"] = insp_uuid_map.get(row.latest_inspection_id) if row.latest_inspection_id else None
        sync_info = erp_map.get(row.latest_inspection_id) if row.latest_inspection_id else None
        item["erp_sync_status"] = sync_info.status if sync_info else None
        item["erp_synced_at"] = sync_info.synced_at if sync_info else None
        item["erp_last_error"] = sync_info.last_error if sync_info else None
        items.append(item)
    return {"items": items, "next_cursor": following}


async def backlog(session: AsyncSession) -> list[dict]:
    """只聚合尚未完成的任务，供内部监控积压及最早入队时间。"""
    rows = await session.execute(select(
        OutboxEvent.status, func.count().label("count"), func.min(OutboxEvent.created_at).label("oldest")
    ).where(OutboxEvent.status.in_(["pending", "running", "failed"])).group_by(OutboxEvent.status))
    return [dict(row) for row in rows.mappings()]


async def history(session: AsyncSession, model, uuid: UUID, limit: int, cursor: Optional[str]) -> dict:
    """用时间和行号共同翻页，同一时刻的多条事件不会漏读。"""
    device_id = await session.scalar(select(Device.id).where(Device.uuid == uuid))
    if device_id is None:
        raise HTTPException(404, "设备不存在")
    if model is Snapshot:
        time, columns = Snapshot.captured_at, [Snapshot.event_type, Snapshot.mapped_attributes]
    else:
        time, columns = Inspection.completed_at, [
            Inspection.grade, Inspection.status, Inspection.counts, Inspection.processing_status]
    query = select(model.id, model.uuid, model.source, time, *columns).where(model.device_id == device_id)
    if cursor:
        try:
            stamp, row_id = cursor.split("|")
            before = datetime.fromisoformat(stamp)
            if not before.tzinfo or not 0 < int(row_id) < 2**63:
                raise ValueError
        except ValueError as error:
            raise HTTPException(422, "游标无效") from error
        query = query.where(tuple_(time, model.id) < (before, int(row_id)))
    rows = (await session.execute(query.order_by(time.desc(), model.id.desc()).limit(limit + 1))).mappings().all()
    following = None
    if len(rows) > limit:
        last = rows[limit - 1]
        following = f"{last[time.key].isoformat()}|{last['id']}"
    return {"items": [{k: v for k, v in row.items() if k != "id"} for row in rows[:limit]],
            "next_cursor": following}
