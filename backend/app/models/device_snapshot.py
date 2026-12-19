from datetime import datetime
from typing import Literal

from pydantic import AwareDatetime, Field, field_validator
from sqlalchemy import Column, DateTime, Index, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field as TableField

from .base import Event
from .common import EventInput, event_time


class Snapshot(Event, table=True):
    """按实际读取事件保存设备信息和当时的商品映射。"""

    __tablename__ = "device_snapshots"
    __table_args__ = (
        UniqueConstraint("source", "event_id"),
        Index("ix_snapshot_history", "device_id", "captured_at", "id"),
    )

    event_type: str = TableField(sa_column=Column(Text, nullable=False))
    captured_at: datetime = TableField(sa_column=Column(DateTime(timezone=True), nullable=False))
    payload: dict = TableField(sa_column=Column(JSONB, nullable=False))
    mapped_attributes: dict = TableField(sa_column=Column(JSONB, nullable=False))


class SnapshotInput(EventInput):
    """一次设备读取，可携带完整快照和检测扩展。"""

    captured_at: AwareDatetime
    event_type: Literal["device_read", "activation", "inspection", "repair_check", "import"]
    device_info: dict
    device_snapshot: dict = Field(default_factory=dict)
    extensions: dict = Field(default_factory=dict)

    _time = field_validator("captured_at")(event_time)
