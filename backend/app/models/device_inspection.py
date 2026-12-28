from datetime import datetime
from typing import Optional, Self
from uuid import UUID

from pydantic import AwareDatetime, ConfigDict, Field, field_validator, model_validator
from sqlalchemy import BigInteger, Column, DateTime, ForeignKey, Index, Text, UniqueConstraint, text
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlmodel import Field as TableField, SQLModel

from .base import Base, Event
from .common import EventInput, event_time


class Inspection(Event, table=True):
    """保存完成的质检，允许引用的设备快照稍后到达。"""

    __tablename__ = "device_inspections"
    __table_args__ = (
        UniqueConstraint("source", "event_id"),
        Index("ix_inspection_history", "device_id", "completed_at", "id"),
        Index("ix_snapshot_reference", "snapshot_source", "snapshot_event_id"),
        Index("ix_inspections_completed_device", text("completed_at DESC"), "device_id"),
    )

    snapshot_id: Optional[int] = TableField(default=None, sa_column=Column(BigInteger, ForeignKey("device_snapshots.id")))
    snapshot_source: Optional[str] = TableField(default=None, sa_type=Text)
    snapshot_event_id: Optional[UUID] = None
    plan_id: Optional[int] = TableField(default=None, sa_column=Column(BigInteger))
    plan_version: Optional[str] = TableField(default=None, sa_type=Text)
    plan_snapshot: Optional[dict] = TableField(default=None, sa_column=Column(JSONB))
    operator_id: Optional[str] = TableField(default=None, sa_type=Text)
    status: str = TableField(sa_column=Column(Text, nullable=False))
    grade: Optional[str] = TableField(default=None, sa_type=Text)
    remark: Optional[str] = TableField(default=None, sa_type=Text)
    counts: dict = TableField(sa_column=Column(JSONB, nullable=False))
    defect_ids: list[int] = TableField(default_factory=list, sa_column=Column(ARRAY(BigInteger)))
    report_id: Optional[UUID] = TableField(default=None, index=True)
    started_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    completed_at: datetime = TableField(sa_column=Column(DateTime(timezone=True), nullable=False))
    report: dict = TableField(sa_column=Column(JSONB, nullable=False))
    processing_status: str = TableField(sa_column=Column(Text, nullable=False))

    @property
    def snapshot_status(self) -> str:
        """将快照依据与报文处理状态分开表示。"""
        if self.snapshot_id:
            return "linked"
        return "pending_snapshot" if self.snapshot_event_id else "missing_snapshot"


class InspectionItem(Base, table=True):
    """保留原检测项目和当时的缺陷名称，支持按项目统计。"""

    __tablename__ = "device_inspection_items"
    __table_args__ = (
        UniqueConstraint("inspection_id", "item_type", "item_key"),
        Index("ix_item_status", "item_key", "status"),
        Index("ix_inspection_items_order", "inspection_id", "sequence"),
    )

    inspection_id: int = TableField(sa_type=BigInteger, foreign_key="device_inspections.id")
    item_type: str
    item_key: str
    sequence: int
    title: Optional[str] = None
    status: str
    inspected: Optional[bool] = None
    remark: Optional[str] = None
    defect_ids: list[int] = TableField(sa_column=Column(ARRAY(BigInteger), nullable=False))
    details: dict = TableField(sa_column=Column(JSONB, nullable=False))


class Report(SQLModel):
    """保留客户端扩展检测项及原始备注。"""

    model_config = ConfigDict(extra="allow")
    completed_at: AwareDatetime
    report_id: Optional[UUID] = None
    started_at: Optional[AwareDatetime] = None
    tests: dict[str, dict] = Field(default_factory=dict)
    grading_items: list[dict] = Field(default_factory=list)
    grade: Optional[str] = None
    remark: Optional[str] = None

    _time = field_validator("completed_at")(event_time)


class Plan(SQLModel):
    """质检方案标识及无凭据的项目清单。"""

    model_config = ConfigDict(extra="forbid")
    id: int = Field(gt=0, lt=2**63)
    version: str
    enabled_steps: Optional[list[str]] = None
    step_defect_ids: Optional[dict[str, list[int]]] = None


class InspectionInput(EventInput):
    """一次已完成质检，引用已有快照或携带独立读取内容。"""

    inspection_id: UUID
    imei: Optional[str] = None
    imei2: Optional[str] = None
    serial_number: Optional[str] = None
    manufacturer: Optional[str] = None
    device_class: Optional[str] = None
    snapshot_source: Optional[str] = Field(None, pattern=r"^[a-zA-Z0-9_.-]{1,64}$")
    snapshot_event_id: Optional[UUID] = None
    content: dict = Field(default_factory=dict)
    plan: Optional[Plan] = None
    operator_id: Optional[str] = None
    report: Report

    @model_validator(mode="after")
    def check_reference(self) -> Self:
        """检查快照引用完整性和质检时间顺序。"""
        if bool(self.snapshot_source) != bool(self.snapshot_event_id):
            raise ValueError("快照引用不完整")
        if self.report.started_at and self.report.started_at > self.report.completed_at:
            raise ValueError("开始时间晚于完成时间")
        return self
