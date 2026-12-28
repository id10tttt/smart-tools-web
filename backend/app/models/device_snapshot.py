from datetime import datetime
from typing import Literal, Optional
from uuid import UUID

from pydantic import AwareDatetime, Field, field_validator
from sqlalchemy import Column, DateTime, Index, Text, UniqueConstraint, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field as TableField, SQLModel

from .base import Event
from .common import EventInput, event_time


class Snapshot(Event, table=True):
    """按实际读取事件保存设备信息和当时的商品映射。"""

    __tablename__ = "device_snapshots"
    __table_args__ = (
        UniqueConstraint("source", "event_id"),
        Index("ix_snapshot_history", "device_id", "captured_at", "id"),
        Index(
            "ix_snapshots_activation_captured",
            text("captured_at DESC"),
            "device_id",
            postgresql_where=text("event_type IN ('activation', 'device_read')"),
        ),
    )

    event_type: str = TableField(sa_column=Column(Text, nullable=False))
    captured_at: datetime = TableField(sa_column=Column(DateTime(timezone=True), nullable=False))
    payload: dict = TableField(sa_column=Column(JSONB, nullable=False))
    mapped_attributes: dict = TableField(sa_column=Column(JSONB, nullable=False))
    battery_capacity: Optional[float] = None
    cycle_count: Optional[int] = None
    battery_serial_number: Optional[str] = None
    mlb_serial_number: Optional[str] = None
    front_camera_serial_number: Optional[str] = None
    back_camera_serial_number: Optional[str] = None
    product_version: Optional[str] = None
    activation_state: Optional[str] = None
    oem_status: Optional[str] = None
    mdm_status: Optional[str] = None
    icloud_status: Optional[str] = None


class SnapshotComparison(SQLModel):
    """指定两个公开快照编号，按请求顺序比较。"""

    previous: UUID
    current: UUID


class SnapshotInput(EventInput):
    """一次设备读取，可携带完整快照和检测扩展。"""

    captured_at: AwareDatetime
    event_type: Literal["device_read", "activation", "inspection", "repair_check", "import"]
    device_info: dict
    device_snapshot: dict = Field(default_factory=dict)
    extensions: dict = Field(default_factory=dict)

    _time = field_validator("captured_at")(event_time)
