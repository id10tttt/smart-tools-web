"""仅内部授权访问的设备查询，历史列表不加载原始 JSON。"""

from datetime import datetime, timedelta, timezone
from math import ceil
from typing import Optional
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import and_, func, or_, select, tuple_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import defer

from app.models import Attachment, Device, ErpSyncJob, Inspection, OutboxEvent, Snapshot
from app.models.device_identifier import Identity
from app.models.device_inspection import InspectionItem
from app.services.device_identity import find_identifiers

SHANGHAI_TZ = timezone(timedelta(hours=8))
ACTIVATION_EVENT_TYPES = ("activation", "device_read")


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
    """返回指定快照或质检，关联信息使用公开编号，合并外键关联查询以降低往返开销。"""
    if model is Inspection:
        row_result = (
            await session.execute(
                select(
                    Inspection,
                    Device.uuid.label("device_uuid"),
                    Snapshot.uuid.label("snapshot_uuid"),
                    ErpSyncJob,
                    OutboxEvent.status.label("outbox_status"),
                )
                .join(Device, Device.id == Inspection.device_id)
                .outerjoin(Snapshot, Snapshot.id == Inspection.snapshot_id)
                .outerjoin(ErpSyncJob, ErpSyncJob.inspection_id == Inspection.id)
                .outerjoin(
                    OutboxEvent,
                    and_(
                        OutboxEvent.event_type == Inspection.__tablename__,
                        OutboxEvent.aggregate_id == Inspection.id,
                        OutboxEvent.revision == 1,
                    ),
                )
                .where(Inspection.uuid == uuid)
            )
        ).first()
        if not row_result:
            raise HTTPException(404, "记录不存在")
        record, device_uuid, snapshot_uuid, sync_job, outbox_status = row_result
    else:
        row_result = (
            await session.execute(
                select(model, Device.uuid.label("device_uuid"))
                .join(Device, Device.id == model.device_id)
                .where(model.uuid == uuid)
            )
        ).first()
        if not row_result:
            raise HTTPException(404, "记录不存在")
        record, device_uuid = row_result
        snapshot_uuid, sync_job, outbox_status = None, None, None

    hidden = {"id", "device_id", "snapshot_id", "payload_hash"}
    data = {c.name: getattr(record, c.name) for c in model.__table__.columns if c.name not in hidden}
    data["device_id"] = device_uuid
    if model is Inspection:
        data["snapshot_status"] = record.snapshot_status
        data["items_status"] = outbox_status
        items = await session.scalars(select(InspectionItem).where(
            InspectionItem.inspection_id == record.id).order_by(InspectionItem.sequence))
        data["items"] = [item.model_dump(exclude={"id", "inspection_id"}) for item in items]
        if not data["items_status"]:
            data["items_status"] = "done" if data["items"] else "unknown"
        if snapshot_uuid is not None:
            data["snapshot_id"] = snapshot_uuid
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
    """单次 SQL 标量子查询汇总设备的快照、质检和有效附件数量。"""
    row = (
        await session.execute(
            select(
                select(func.count()).select_from(Snapshot).where(Snapshot.device_id == device_id).scalar_subquery().label("snapshots_count"),
                select(func.count()).select_from(Inspection).where(Inspection.device_id == device_id).scalar_subquery().label("inspections_count"),
                select(func.count())
                .select_from(Attachment)
                .where(Attachment.device_id == device_id, Attachment.deleted_at.is_(None))
                .scalar_subquery()
                .label("attachments_count"),
            )
        )
    ).mappings().one()
    return {
        "snapshots_count": row["snapshots_count"] or 0,
        "inspections_count": row["inspections_count"] or 0,
        "attachments_count": row["attachments_count"] or 0,
    }


def _format_capacity_bytes(raw: Optional[int]) -> Optional[str]:
    """将原始磁盘字节数转换为与前端一致的标准容量标签（如 128 GB、1 TB）。"""
    if not raw or raw <= 0:
        return None
    gb = round(raw / 1_000_000_000)
    if gb >= 1000 and gb % 1000 == 0:
        return f"{gb // 1000} TB"
    if gb >= 1024 and gb % 1024 == 0:
        return f"{gb // 1024} TB"
    if gb >= 1000:
        return f"{round(gb / 1000, 1):g} TB"
    return f"{gb} GB" if gb > 0 else None


async def device_daily_stats(session: AsyncSession) -> dict:
    """汇总近 7 日每日激活/质检设备数、今日与昨日统计，以及近 7 日每日按机型/内存/颜色分组统计（按北京时间自然日切分）。"""
    now_local = datetime.now(SHANGHAI_TZ)
    today_start = now_local.replace(hour=0, minute=0, second=0, microsecond=0)
    tomorrow_start = today_start + timedelta(days=1)
    week_start = today_start - timedelta(days=6)

    act_day_expr = func.date_trunc("day", func.timezone("Asia/Shanghai", Snapshot.captured_at))
    insp_day_expr = func.date_trunc("day", func.timezone("Asia/Shanghai", Inspection.completed_at))

    marketing_name_expr = func.coalesce(func.nullif(func.btrim(Device.marketing_name), ""), "")
    product_type_expr = func.coalesce(func.nullif(func.btrim(Device.product_type), ""), "")
    product_name_expr = func.coalesce(func.nullif(func.btrim(Device.product_name), ""), "")
    storage_label_expr = func.coalesce(func.nullif(func.btrim(Device.storage_label), ""), "")
    color_expr = func.coalesce(func.nullif(func.btrim(Device.color), ""), "")
    enclosure_color_expr = func.coalesce(func.nullif(func.btrim(Device.enclosure_color_code), ""), "")
    device_color_expr = func.coalesce(func.nullif(func.btrim(Device.device_color_code), ""), "")

    spec_columns = (
        marketing_name_expr.label("marketing_name"),
        product_type_expr.label("product_type"),
        product_name_expr.label("product_name"),
        storage_label_expr.label("storage_label"),
        Device.total_disk_capacity.label("total_disk_capacity"),
        color_expr.label("color"),
        enclosure_color_expr.label("enclosure_color_code"),
        device_color_expr.label("device_color_code"),
        func.max(func.nullif(func.btrim(Device.sku), "")).label("sku"),
    )
    spec_group_by = (
        marketing_name_expr,
        product_type_expr,
        product_name_expr,
        storage_label_expr,
        Device.total_disk_capacity,
        color_expr,
        enclosure_color_expr,
        device_color_expr,
    )

    act_rows = (
        await session.execute(
            select(
                act_day_expr.label("day"),
                *spec_columns,
                func.count(func.distinct(Snapshot.device_id)).label("cnt"),
            )
            .join(Device, Device.id == Snapshot.device_id)
            .where(
                Snapshot.event_type.in_(ACTIVATION_EVENT_TYPES),
                Snapshot.captured_at >= week_start,
                Snapshot.captured_at < tomorrow_start,
            )
            .group_by(act_day_expr, *spec_group_by)
        )
    ).all()

    insp_rows = (
        await session.execute(
            select(
                insp_day_expr.label("day"),
                *spec_columns,
                func.count(func.distinct(Inspection.device_id)).label("cnt"),
            )
            .join(Device, Device.id == Inspection.device_id)
            .where(
                Inspection.completed_at >= week_start,
                Inspection.completed_at < tomorrow_start,
            )
            .group_by(insp_day_expr, *spec_group_by)
        )
    ).all()

    act_by_day: dict[str, int] = {}
    insp_by_day: dict[str, int] = {}
    day_spec_maps: dict[str, dict[tuple, dict]] = {}

    def _merge_spec_row(day_str: str, row, field: str) -> None:
        cnt = int(row.cnt or 0)
        if cnt <= 0:
            return
        resolved_storage = row.storage_label or _format_capacity_bytes(row.total_disk_capacity) or ""
        key = (
            row.marketing_name or "",
            row.product_type or "",
            row.product_name or "",
            resolved_storage,
            row.color or "",
            row.enclosure_color_code or "",
            row.device_color_code or "",
        )
        day_map = day_spec_maps.setdefault(day_str, {})
        entry = day_map.get(key)
        if entry is None:
            entry = {
                "marketing_name": row.marketing_name or None,
                "product_type": row.product_type or None,
                "product_name": row.product_name or None,
                "storage_label": resolved_storage or None,
                "color": row.color or None,
                "enclosure_color_code": row.enclosure_color_code or None,
                "device_color_code": row.device_color_code or None,
                "sku": row.sku or None,
                "activations": 0,
                "inspections": 0,
            }
            day_map[key] = entry
        elif not entry["sku"] and row.sku:
            entry["sku"] = row.sku
        entry[field] += cnt

    for row in act_rows:
        if row.day is None:
            continue
        day_str = row.day.strftime("%Y-%m-%d")
        cnt = int(row.cnt or 0)
        act_by_day[day_str] = act_by_day.get(day_str, 0) + cnt
        _merge_spec_row(day_str, row, "activations")

    for row in insp_rows:
        if row.day is None:
            continue
        day_str = row.day.strftime("%Y-%m-%d")
        cnt = int(row.cnt or 0)
        insp_by_day[day_str] = insp_by_day.get(day_str, 0) + cnt
        _merge_spec_row(day_str, row, "inspections")

    daily_trend = []
    daily_breakdown: dict[str, list[dict]] = {}
    for offset in range(7):
        day_str = (week_start + timedelta(days=offset)).strftime("%Y-%m-%d")
        daily_trend.append(
            {
                "date": day_str,
                "activations": act_by_day.get(day_str, 0),
                "inspections": insp_by_day.get(day_str, 0),
            }
        )
        items = sorted(
            day_spec_maps.get(day_str, {}).values(),
            key=lambda item: (
                -(item["activations"] + item["inspections"]),
                -item["activations"],
                item["marketing_name"] or item["product_type"] or "\uffff",
                item["storage_label"] or "\uffff",
                item["color"] or "\uffff",
            ),
        )
        daily_breakdown[day_str] = items

    today_key = today_start.strftime("%Y-%m-%d")
    yesterday_key = (today_start - timedelta(days=1)).strftime("%Y-%m-%d")

    return {
        "date": today_key,
        "timezone": "Asia/Shanghai",
        "today_activations": act_by_day.get(today_key, 0),
        "today_inspections": insp_by_day.get(today_key, 0),
        "yesterday_activations": act_by_day.get(yesterday_key, 0),
        "yesterday_inspections": insp_by_day.get(yesterday_key, 0),
        "daily_trend": daily_trend,
        "daily_breakdown": daily_breakdown,
        "today_by_sku": daily_breakdown.get(today_key, []),
    }


async def list_devices(
    session: AsyncSession,
    *,
    limit: int = 80,
    page: int = 1,
    cursor: Optional[str] = None,
    q: Optional[str] = None,
    grade: Optional[str] = None,
    erp_status: Optional[str] = None,
    has_report: Optional[bool] = None,
) -> dict:
    """按创建时间倒序分页返回设备列表（缺省 limit=80, page=1，兼容 cursor），附带附件数、质检数与最新 ERP 同步状态。"""
    base_query = select(Device)
    if q and q.strip():
        q_clean = q.strip()
        if len(q_clean) == 15 and q_clean.isdecimal():
            base_query = base_query.where(or_(Device.imei == q_clean, Device.imei2 == q_clean))
        else:
            pattern = f"%{q_clean}%"
            base_query = base_query.where(or_(
                Device.imei.ilike(pattern),
                Device.imei2.ilike(pattern),
                Device.serial_number.ilike(pattern),
                Device.marketing_name.ilike(pattern),
                Device.product_name.ilike(pattern),
                Device.sku.ilike(pattern),
            ))
    if grade:
        base_query = base_query.where(Device.latest_grade == grade)
    if has_report is True:
        base_query = base_query.where(Device.latest_inspection_id.is_not(None))
    elif has_report is False:
        base_query = base_query.where(Device.latest_inspection_id.is_(None))
    if erp_status:
        base_query = base_query.join(ErpSyncJob, ErpSyncJob.inspection_id == Device.latest_inspection_id).where(
            ErpSyncJob.status == erp_status
        )

    query = base_query.options(defer(Device.field_sources))
    if cursor:
        try:
            stamp, row_id = cursor.split("|")
            before = datetime.fromisoformat(stamp)
            if not before.tzinfo or not 0 < int(row_id) < 2**63:
                raise ValueError
        except ValueError as error:
            raise HTTPException(422, "游标无效") from error
        total = int((await session.scalar(select(func.count()).select_from(base_query.subquery()))) or 0)
        ordered = (
            query.where(tuple_(Device.created_at, Device.id) < (before, int(row_id)))
            .order_by(Device.created_at.desc(), Device.id.desc())
            .limit(limit + 1)
        )
        rows = list(await session.scalars(ordered))
    else:
        offset = (page - 1) * limit
        window_query = (
            query.add_columns(func.count().over().label("_total_count"))
            .order_by(Device.created_at.desc(), Device.id.desc())
            .offset(offset)
            .limit(limit + 1)
        )
        result_rows = (await session.execute(window_query)).all()
        rows = [r[0] for r in result_rows]
        if result_rows:
            total = int(result_rows[0][1])
        elif page > 1:
            total = int((await session.scalar(select(func.count()).select_from(base_query.subquery()))) or 0)
        else:
            total = 0
    total_pages = ceil(total / limit) if total > 0 else 0
    following = None
    has_more = len(rows) > limit
    if has_more:
        last = rows[limit - 1]
        following = f"{last.created_at.isoformat()}|{last.id}"
    page_rows = rows[:limit]
    if not page_rows:
        return {
            "items": [],
            "next_cursor": None,
            "page": page,
            "limit": limit,
            "total": total,
            "total_pages": total_pages,
            "has_more": False,
        }

    device_ids = [d.id for d in page_rows]
    latest_insp_ids = [d.latest_inspection_id for d in page_rows if d.latest_inspection_id]

    insp_counts = dict((await session.execute(
        select(Inspection.device_id, func.count()).where(Inspection.device_id.in_(device_ids)).group_by(Inspection.device_id)
    )).all())
    att_counts = dict((await session.execute(
        select(Attachment.device_id, func.count())
        .where(Attachment.device_id.in_(device_ids), Attachment.deleted_at.is_(None))
        .group_by(Attachment.device_id)
    )).all())
    latest_insp_map = {}
    if latest_insp_ids:
        insp_sync_rows = await session.execute(
            select(
                Inspection.id.label("inspection_id"),
                Inspection.uuid.label("inspection_uuid"),
                ErpSyncJob.status.label("erp_status"),
                ErpSyncJob.synced_at.label("erp_synced_at"),
                ErpSyncJob.last_error.label("erp_last_error"),
            )
            .outerjoin(ErpSyncJob, ErpSyncJob.inspection_id == Inspection.id)
            .where(Inspection.id.in_(latest_insp_ids))
        )
        latest_insp_map = {r.inspection_id: r for r in insp_sync_rows}

    items = []
    for row in page_rows:
        item = profile(row, sources=False)
        item["inspections_count"] = insp_counts.get(row.id, 0)
        item["attachments_count"] = att_counts.get(row.id, 0)
        latest_info = latest_insp_map.get(row.latest_inspection_id) if row.latest_inspection_id else None
        item["latest_inspection_uuid"] = latest_info.inspection_uuid if latest_info else None
        item["erp_sync_status"] = latest_info.erp_status if latest_info else None
        item["erp_synced_at"] = latest_info.erp_synced_at if latest_info else None
        item["erp_last_error"] = latest_info.erp_last_error if latest_info else None
        items.append(item)
    return {
        "items": items,
        "next_cursor": following,
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
        "has_more": has_more,
    }


async def backlog(session: AsyncSession) -> list[dict]:
    """只聚合尚未完成的任务，供内部监控积压及最早入队时间。"""
    rows = await session.execute(select(
        OutboxEvent.status, func.count().label("count"), func.min(OutboxEvent.created_at).label("oldest")
    ).where(OutboxEvent.status.in_(["pending", "running", "failed"])).group_by(OutboxEvent.status))
    return [dict(row) for row in rows.mappings()]


async def history(
    session: AsyncSession,
    model,
    uuid: UUID,
    limit: int = 80,
    cursor: Optional[str] = None,
    *,
    page: int = 1,
) -> dict:
    """用时间和行号共同翻页，同一时刻的多条事件不会漏读（缺省 limit=80, page=1，兼容 cursor）。"""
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
        total = int((await session.scalar(select(func.count()).select_from(model).where(model.device_id == device_id))) or 0)
        ordered = (
            query.where(tuple_(time, model.id) < (before, int(row_id)))
            .order_by(time.desc(), model.id.desc())
            .limit(limit + 1)
        )
        rows = (await session.execute(ordered)).mappings().all()
    else:
        offset = (page - 1) * limit
        ordered = (
            query.add_columns(func.count().over().label("_total_count"))
            .order_by(time.desc(), model.id.desc())
            .offset(offset)
            .limit(limit + 1)
        )
        rows = (await session.execute(ordered)).mappings().all()
        if rows:
            total = int(rows[0]["_total_count"])
        elif page > 1:
            total = int((await session.scalar(select(func.count()).select_from(model).where(model.device_id == device_id))) or 0)
        else:
            total = 0
    total_pages = ceil(total / limit) if total > 0 else 0
    following = None
    has_more = len(rows) > limit
    if has_more:
        last = rows[limit - 1]
        following = f"{last[time.key].isoformat()}|{last['id']}"
    return {
        "items": [{k: v for k, v in row.items() if k not in ("id", "_total_count")} for row in rows[:limit]],
        "next_cursor": following,
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
        "has_more": has_more,
    }
