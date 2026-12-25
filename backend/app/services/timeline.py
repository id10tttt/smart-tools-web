"""按实际采集顺序比较设备历史，局部上报不产生虚假换件记录。"""

from datetime import datetime
from math import ceil
from typing import Optional
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Device, Snapshot
from app.models.device_snapshot import SnapshotComparison

# 只扫描指定设备的结构化列。先过滤缺失值再取上次有效读数，补传后自动重算。
CHANGES = """
WITH readings AS (
    SELECT s.id, s.uuid, s.captured_at, part, value,
           lag(value) OVER series AS previous_value,
           lag(s.uuid) OVER series AS previous_uuid,
           lag(s.captured_at) OVER series AS previous_time
    FROM device_snapshots s
    CROSS JOIN LATERAL (VALUES
        ('battery', s.battery_serial_number),
        ('mlb', s.mlb_serial_number),
        ('front_camera', s.front_camera_serial_number),
        ('back_camera', s.back_camera_serial_number)
    ) AS parts(part, value)
    WHERE s.device_id = :device AND value IS NOT NULL AND value <> ''
    WINDOW series AS (PARTITION BY part ORDER BY s.captured_at, s.id)
)
SELECT captured_at AS moment, 'component' AS kind, id, part, uuid,
       jsonb_build_object('previous', previous_uuid, 'old_value', previous_value,
                          'new_value', value) AS details
FROM readings WHERE previous_time < captured_at AND previous_value <> value
"""

EVENTS = """
UNION ALL
SELECT captured_at,
       CASE WHEN source = 'erp_trace' THEN 'erp_trace' ELSE 'snapshot' END,
       id,
       '',
       uuid,
       CASE
           WHEN source = 'erp_trace' THEN jsonb_build_object(
               'event_type', event_type,
               'source', source,
               'picking_type_name', payload->>'picking_type_name',
               'operation_type', payload->>'operation_type',
               'picking_name', payload->>'picking_name',
               'reference', payload->>'reference',
               'origin', payload->>'origin',
               'location_name', payload->>'location_name',
               'location_dest_name', payload->>'location_dest_name',
               'operator_name', payload->>'operator_name',
               'state', payload->>'state',
               'defect_data', COALESCE(payload->'defect_data', '[]'::jsonb),
               'repaired_defect_data', COALESCE(payload->'repaired_defect_data', '[]'::jsonb)
           )
           ELSE jsonb_build_object('event_type', event_type)
       END
FROM device_snapshots WHERE device_id = :device
UNION ALL
SELECT completed_at, 'inspection', id, '', uuid, jsonb_build_object('grade', grade, 'counts', counts)
FROM device_inspections WHERE device_id = :device
UNION ALL
SELECT captured_at, 'attachment', id, category, uuid,
       jsonb_build_object('category', category, 'filename', filename,
                          'content_type', content_type, 'size_bytes', size_bytes)
FROM device_attachments WHERE device_id = :device AND deleted_at IS NULL
"""


async def timeline(
    session: AsyncSession,
    uuid: UUID,
    limit: int = 80,
    cursor: Optional[str] = None,
    changes_only: bool = False,
    *,
    page: int = 1,
    device_id: Optional[int] = None,
) -> dict:
    """按时间和稳定复合键分页，避免同一快照的多项变化跨页遗漏（缺省 limit=80, page=1，兼容 cursor）。"""
    device = device_id if device_id is not None else await session.scalar(select(Device.id).where(Device.uuid == uuid))
    if not device:
        raise HTTPException(404, "设备不存在")
    params: dict = {"device": device, "size": limit + 1}
    where = ""
    offset_clause = ""
    if cursor:
        try:
            stamp, kind, row_id, part = cursor.split("|")
            moment = datetime.fromisoformat(stamp)
            if not moment.tzinfo or not 0 < int(row_id) < 2**63:
                raise ValueError
        except ValueError as exc:
            raise HTTPException(422, "游标无效") from exc
        params.update(moment=moment, kind=kind, row_id=int(row_id), part=part)
        where = "WHERE (moment, kind, id, part) < (:moment, :kind, :row_id, :part)"
    elif page > 1:
        params["offset"] = (page - 1) * limit
        offset_clause = " OFFSET :offset"
    union = CHANGES if changes_only else CHANGES + EVENTS
    if cursor:
        total = int((await session.scalar(text(f"SELECT count(*) FROM ({union}) events"), {"device": device})) or 0)
        statement = text(
            f"SELECT * FROM ({union}) events {where} "
            f"ORDER BY moment DESC, kind DESC, id DESC, part DESC LIMIT :size"
        )
        rows = (await session.execute(statement, params)).mappings().all()
    else:
        statement = text(
            f"WITH events AS ({union}) "
            f"SELECT events.*, count(*) OVER() AS _total_count FROM events "
            f"ORDER BY moment DESC, kind DESC, id DESC, part DESC LIMIT :size{offset_clause}"
        )
        rows = (await session.execute(statement, params)).mappings().all()
        if rows:
            total = int(rows[0]["_total_count"])
        elif page > 1:
            total = int((await session.scalar(text(f"SELECT count(*) FROM ({union}) events"), {"device": device})) or 0)
        else:
            total = 0
    total_pages = ceil(total / limit) if total > 0 else 0
    following = None
    has_more = len(rows) > limit
    if has_more:
        last = rows[limit - 1]
        following = f"{last.moment.isoformat()}|{last.kind}|{last.id}|{last.part}"
    return {
        "items": [{k: v for k, v in row.items() if k not in ("id", "_total_count")} for row in rows[:limit]],
        "next_cursor": following,
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
        "has_more": has_more,
    }


async def compare(session: AsyncSession, pair: SnapshotComparison) -> dict:
    """按输入方向比较两次读取的业务属性，区分缺失和变化。"""
    rows = await session.execute(select(Snapshot.uuid, Snapshot.device_id, Snapshot.mapped_attributes)
                                 .where(Snapshot.uuid.in_([pair.previous, pair.current])))
    records = {row.uuid: row for row in rows}
    if pair.previous not in records or pair.current not in records:
        raise HTTPException(404, "快照不存在")
    left, right = records[pair.previous], records[pair.current]
    if left.device_id != right.device_id:
        raise HTTPException(409, "快照所属设备不同")
    old, new = left.mapped_attributes, right.mapped_attributes
    items = []
    for field in sorted(old.keys() | new.keys()):
        before, after = old.get(field), new.get(field)
        if before is None and after is None:
            continue
        status = "missing" if before is None or after is None else "changed" if before != after else "same"
        items.append({"field": field, "before": before, "after": after, "status": status})
    return {"previous": pair.previous, "current": pair.current, "items": items}
