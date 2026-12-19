"""批量接收设备事件，在同一事务内合并主档并保留历史。"""

import hashlib
import json
from collections import Counter
from dataclasses import dataclass
from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import or_, select, text, tuple_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import defer, load_only

from .attributes import map_product, merge_attributes, read_event
from .models import Device, Identifier, Inspection, OutboxEvent, Snapshot
from .schemas import Identity, InspectionInput, SnapshotInput


@dataclass
class Reading:
    """已校验的单次读取和请求内位置。"""

    index: int
    event: SnapshotInput | InspectionInput
    identity: Identity
    attrs: dict
    digest: str

    @classmethod
    def parse(cls, index: int, event: SnapshotInput | InspectionInput) -> "Reading":
        """按规范化的业务报文生成重传摘要。"""
        identity, attrs = read_event(event)
        raw = json.dumps(event.model_dump(mode="json"), sort_keys=True, allow_nan=False)
        return cls(index, event, identity, attrs, hashlib.sha256(raw.encode()).hexdigest())

    @property
    def key(self) -> tuple[str, UUID]:
        """返回当前事件的去重键。"""
        return self.event.source, self.event.event_id

    @property
    def snapshot_key(self) -> tuple[str, UUID] | None:
        """返回引用或自带快照的来源及事件号。"""
        if isinstance(self.event, SnapshotInput):
            return self.key
        if self.event.snapshot_event_id:
            return self.event.snapshot_source, self.event.snapshot_event_id
        return self.key if self.event.content else None

    @property
    def at(self) -> datetime:
        """取实际业务时间。"""
        if isinstance(self.event, SnapshotInput):
            return self.event.captured_at
        return self.event.report.completed_at


async def find_identifiers(session: AsyncSession, keys: set) -> list[Identifier]:
    """批量读取有效标识，避免对每条设备分别查询。"""
    columns = tuple_(Identifier.namespace, Identifier.identifier_type, Identifier.identifier_value)
    query = select(Identifier).where(Identifier.is_active.is_(True), columns.in_(keys))
    return list(await session.scalars(query))


async def lock_batch(session: AsyncSession, readings: list[Reading]) -> None:
    """对所有标识、事件和跨来源快照引用按固定次序加事务锁。"""
    keys = set()
    for reading in readings:
        keys.update(str(key) for key in reading.identity.keys())
        if reading.snapshot_key:
            keys.add(f"snapshot:{reading.snapshot_key}")
        if isinstance(reading.event, InspectionInput):
            keys.update((f"inspection:{reading.key}", f"uuid:{reading.event.inspection_id}"))
    await session.execute(text("""
        SELECT pg_advisory_xact_lock(lock_id)
        FROM (SELECT DISTINCT hashtextextended(k, 0) AS lock_id
              FROM unnest(CAST(:keys AS text[])) AS k ORDER BY lock_id) AS ordered
    """), {"keys": list(keys)})


def compatible(device: Device, identity: Identity) -> bool:
    """防止同一序列号将已知设备改绑到另一组号码。"""
    for key in ("manufacturer", "device_class", "serial_number", "udid"):
        old, new = getattr(device, key), getattr(identity, key)
        if old and new and old.casefold() != new.casefold():
            return False
    old = {device.imei, device.imei2} - {None}
    new = {identity.imei, identity.imei2} - {None}
    if len(old | new) > 2:
        return False
    if old.intersection(new):
        return True
    return not ((device.imei and identity.imei) or (device.imei2 and identity.imei2))


def bind_identity(device: Device, reading: Reading, identifiers: dict, owners: dict) -> None:
    """更新已确认标识的观察时间，已有主副卡顺序保持不变。"""
    identity, at = reading.identity, reading.at
    for key in ("manufacturer", "device_class", "serial_number", "udid"):
        if not getattr(device, key):
            setattr(device, key, getattr(identity, key))
    for key in ("imei", "imei2"):
        number = getattr(identity, key)
        if number and number not in (device.imei, device.imei2):
            slot = key
            if getattr(device, slot):
                slot = "imei2" if key == "imei" else "imei"
            setattr(device, slot, number)
    for key in identity.keys():
        if key not in identifiers:
            identifiers[key] = Identifier(namespace=key[0], identifier_type=key[1],
                                          identifier_value=key[2], first_seen_at=at, last_seen_at=at)
        row = identifiers[key]
        row.first_seen_at = min(row.first_seen_at, at)
        row.last_seen_at = max(row.last_seen_at, at)
        owners[key] = device
    device.first_seen_at = min(device.first_seen_at, at)
    device.last_seen_at = max(device.last_seen_at, at)
    device.revision += 1


def build_inspection(reading: Reading) -> Inspection:
    """保存完成质检的原始项目，未明确通过的检查不得计为通过。"""
    event = reading.event
    report = event.report
    counts = Counter()
    for item in [*report.tests.values(), *report.grading_items]:
        status = item.get("status")
        if item.get("inspected") is False:
            status = "pending"
        counts[status if status in ("pass", "fail", "skipped", "pending") else "unknown"] += 1
    ref = reading.snapshot_key
    return Inspection(
        uuid=event.inspection_id, source=event.source, event_id=event.event_id,
        schema_version=event.schema_version, payload_hash=reading.digest,
        snapshot_source=ref[0] if ref else None, snapshot_event_id=ref[1] if ref else None,
        plan_id=event.plan.id if event.plan else None,
        plan_version=event.plan.version if event.plan else None,
        plan_snapshot=event.plan.model_dump() if event.plan else None,
        operator_id=event.operator_id, status="completed", grade=report.grade,
        remark=report.remark, counts=dict(counts), started_at=report.started_at,
        completed_at=reading.at, report=event.model_dump(mode="json", exclude_unset=True),
        processing_status="pending_snapshot" if ref else "stored",
    )


async def load_history(session: AsyncSession, readings: list[Reading]) -> tuple[dict, dict, dict]:
    """批量查询去重信息和待关联记录，跳过大报文列。"""
    refs = {r.snapshot_key for r in readings if r.snapshot_key}
    snapshots = await session.scalars(select(Snapshot).options(
        load_only(Snapshot.source, Snapshot.event_id, Snapshot.uuid, Snapshot.payload_hash,
                  Snapshot.device_id)
    ).where(tuple_(Snapshot.source, Snapshot.event_id).in_(refs)))
    by_ref = {(s.source, s.event_id): s for s in snapshots}
    pending = tuple_(Inspection.snapshot_source, Inspection.snapshot_event_id).in_(refs)
    clauses = [pending & Inspection.snapshot_id.is_(None)]
    if isinstance(readings[0].event, InspectionInput):
        clauses.extend([
            tuple_(Inspection.source, Inspection.event_id).in_([r.key for r in readings]),
            Inspection.uuid.in_([r.event.inspection_id for r in readings]),
        ])
    rows = await session.scalars(select(Inspection).options(
        defer(Inspection.report), defer(Inspection.plan_snapshot)
    ).where(or_(*clauses)))
    inspections = {(i.source, i.event_id): i for i in rows}
    return by_ref, inspections, {i.uuid: i for i in inspections.values()}


class Batch:
    """在内存中处理同批事件间的依赖，分阶段批量写入。"""

    def __init__(self, catalog: dict, identifiers: list, devices: dict, history: tuple):
        """建立本批次的标识、历史及待写入对象索引。"""
        self.catalog = catalog
        self.identifiers = {(i.namespace, i.identifier_type, i.identifier_value): i for i in identifiers}
        self.owners = {key: devices[i.device_id] for key, i in self.identifiers.items()}
        self.snapshots, self.inspections, self.inspection_ids = history
        self.waiting = {}
        for inspection in self.inspections.values():
            if inspection.snapshot_event_id and not inspection.snapshot_id:
                ref = inspection.snapshot_source, inspection.snapshot_event_id
                self.waiting.setdefault(ref, []).append(inspection)
        self.created = []
        self.record_devices = {}

    def accept(self, reading: Reading) -> tuple[Device, Snapshot | Inspection, bool]:
        """先检查全部冲突，再更新主档，避免失败项污染同批其他记录。"""
        event = reading.event
        inspecting = isinstance(event, InspectionInput)
        matches = {self.owners[key] for key in reading.identity.keys() if key in self.owners}
        if len(matches) > 1:
            raise ValueError("identity_conflict")
        device = next(iter(matches), None)
        existing = (self.inspections if inspecting else self.snapshots).get(reading.key)
        if existing:
            if existing.payload_hash != reading.digest or not device:
                raise ValueError("event_conflict")
            return device, existing, True
        if inspecting and event.inspection_id in self.inspection_ids:
            raise ValueError("inspection_conflict")
        if device and not compatible(device, reading.identity):
            raise ValueError("identity_conflict")
        ref = reading.snapshot_key
        snapshot = self.snapshots.get(ref)
        if inspecting and snapshot and not event.snapshot_event_id:
            raise ValueError("event_conflict")
        device = device or Device(uuid=uuid4(), revision=0, field_sources={},
                                  first_seen_at=reading.at, last_seen_at=reading.at)
        for related in ([snapshot] if snapshot else self.waiting.get(ref, [])):
            if related in self.record_devices:
                same = self.record_devices[related] is device
            else:
                same = related.device_id == device.id
            if not same:
                raise ValueError("snapshot_device_conflict")

        bind_identity(device, reading, self.identifiers, self.owners)
        if not inspecting or (event.content and not event.snapshot_event_id):
            snapshot = Snapshot(
                uuid=uuid4(), source=event.source, event_id=event.event_id,
                event_type="inspection" if inspecting else event.event_type,
                schema_version=event.schema_version, captured_at=reading.at,
                payload_hash=reading.digest, payload=event.content if inspecting else
                event.model_dump(mode="json", exclude_unset=True),
                mapped_attributes={**reading.attrs, **map_product(reading.attrs, self.catalog)},
            )
            self.snapshots[ref] = snapshot
            self.record_devices[snapshot] = device
            self.created.append(snapshot)
            merge_attributes(device, reading.attrs, reading.at, str(snapshot.uuid), self.catalog)
        if not inspecting:
            return device, snapshot, False
        inspection = build_inspection(reading)
        if ref:
            self.waiting.setdefault(ref, []).append(inspection)
        self.inspections[reading.key] = self.inspection_ids[event.inspection_id] = inspection
        self.record_devices[inspection] = device
        self.created.append(inspection)
        return device, inspection, False

    async def save(self, session: AsyncSession) -> None:
        """先取数据库主键，再批量关联快照和更新最新指针。"""
        session.add_all(set(self.record_devices.values()))
        await session.flush()
        for key, identifier in self.identifiers.items():
            if identifier.device_id is None:
                identifier.device_id = self.owners[key].id
                session.add(identifier)
        for row in self.created:
            row.device_id = self.record_devices[row].id
        session.add_all(self.created)
        await session.flush()
        for ref, waiting in self.waiting.items():
            if snapshot := self.snapshots.get(ref):
                for row in waiting:
                    row.snapshot_id = snapshot.id
                    row.processing_status = "stored"
        for row in self.created:
            device = self.record_devices[row]
            if isinstance(row, Snapshot):
                current = device.field_sources.get("latest_snapshot", {})
                if not current or row.captured_at > datetime.fromisoformat(current["at"]):
                    device.latest_snapshot_id = row.id
                    device.field_sources = {**device.field_sources, "latest_snapshot": {
                        "at": row.captured_at.isoformat(), "record": str(row.uuid)}}
            elif not device.latest_inspected_at or row.completed_at > device.latest_inspected_at:
                device.latest_inspection_id = row.id
                device.latest_inspected_at = row.completed_at
                device.latest_grade = row.grade
                device.latest_inspection_status = row.status
            session.add(OutboxEvent(event_type=row.__tablename__, aggregate_id=row.id, revision=1))


async def ingest(session: AsyncSession, readings: list[Reading], results: list, catalog: dict) -> None:
    """在调用方事务内批量接收事件，按原位置填充逐项结果。"""
    await lock_batch(session, readings)
    identifiers = await find_identifiers(session, set().union(*(r.identity.keys() for r in readings)))
    ids = {i.device_id for i in identifiers}
    devices = await session.scalars(select(Device).where(Device.id.in_(ids)).order_by(Device.id).with_for_update())
    batch = Batch(catalog, identifiers, {d.id: d for d in devices}, await load_history(session, readings))
    accepted = {}
    for reading in readings:
        try:
            accepted[reading.index] = batch.accept(reading)
        except ValueError as error:
            results[reading.index] = {"status": 409, "error": str(error)}
    await batch.save(session)
    for index, (device, row, duplicate) in accepted.items():
        result = {"status": 200 if duplicate else 201, "duplicate": duplicate,
                  "device_id": device.uuid, "event_id": row.event_id}
        if isinstance(row, Snapshot):
            result.update(snapshot_id=row.uuid, is_latest=row.id == device.latest_snapshot_id)
        else:
            result.update(inspection_id=row.uuid, processing_status=row.processing_status)
        results[index] = result
