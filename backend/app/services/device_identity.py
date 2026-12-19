"""批量解析设备身份并登记相容的设备标识。"""

import hashlib
import json
from dataclasses import dataclass
from datetime import datetime
from typing import Optional, Union
from uuid import UUID

from sqlalchemy import select, tuple_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Device, Identifier
from app.models.device_identifier import Identity
from app.models.device_inspection import InspectionInput
from app.models.device_snapshot import SnapshotInput
from app.services.device_attribute import read_event


@dataclass
class Reading:
    """已校验的单次读取和请求内位置。"""

    index: int
    event: Union[SnapshotInput, InspectionInput]
    identity: Identity
    attrs: dict
    digest: str

    @classmethod
    def parse(cls, index: int, event: Union[SnapshotInput, InspectionInput],
              legacy_ios: bool = False) -> "Reading":
        """按规范化的业务报文生成重传摘要。"""
        identity, attrs = read_event(event)
        data = event.model_dump(mode="json")
        if legacy_ios:
            # 旧 iOS 每次序列化重新生成完成时间，重启后的重放保留首次时间。
            data["report"].pop("completed_at", None)
        if isinstance(event, InspectionInput) and event.report.report_id is None:
            # 兼容新增报告编号字段前已保存的事件摘要。
            data["report"].pop("report_id", None)
        raw = json.dumps(data, sort_keys=True, allow_nan=False)
        return cls(index, event, identity, attrs, hashlib.sha256(raw.encode()).hexdigest())

    @property
    def key(self) -> tuple[str, UUID]:
        """返回当前事件的去重键。"""
        return self.event.source, self.event.event_id

    @property
    def snapshot_key(self) -> Optional[tuple[str, UUID]]:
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
