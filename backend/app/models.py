"""设备主档与不可覆盖的采集、质检记录。"""

from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import (
    BigInteger, Boolean, Column, DateTime, ForeignKey, Index, Integer, Numeric,
    String, Text, UniqueConstraint, func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    """服务独立数据库的模型基类。"""


class Device(Base):
    """保存一台物理设备的当前有效值，字段来源按采集时间独立维护。"""

    __tablename__ = "devices"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    uuid: Mapped[UUID] = mapped_column(default=uuid4, unique=True)
    imei = Column(String(15))
    imei2 = Column(String(15))
    serial_number = Column(Text)
    udid = Column(Text)
    manufacturer = Column(Text)
    device_class = Column(Text)
    product_type = Column(Text)
    hardware_model = Column(Text)
    marketing_name = Column(Text)
    product_name = Column(Text)
    sku = Column(Text)
    erp_product_id = Column(BigInteger)
    regulatory_model = Column(Text)
    model_number = Column(Text)
    model_number_raw = Column(Text)
    version = Column(Text)
    color = Column(Text)
    enclosure_color_code = Column(Text)
    device_color_code = Column(Text)
    total_disk_capacity = Column(BigInteger)
    storage_label = Column(Text)
    mapping_version = Column(Text)
    mapping_status = Column(Text)
    product_version = Column(Text)
    build_version = Column(Text)
    activation_state = Column(Text)
    battery_capacity = Column(Numeric(6, 2))
    cycle_count = Column(Integer)
    mlb_serial_number = Column(Text)
    battery_serial_number = Column(Text)
    front_camera_serial_number = Column(Text)
    back_camera_serial_number = Column(Text)
    oem_status = Column(Text)
    mdm_status = Column(Text)
    icloud_status = Column(Text)
    latest_grade = Column(Text)
    latest_inspection_status = Column(Text)
    latest_inspected_at = Column(DateTime(timezone=True))
    latest_snapshot_id = Column(BigInteger, ForeignKey(
        "device_snapshots.id", use_alter=True, name="fk_latest_snapshot"
    ))
    latest_inspection_id = Column(BigInteger, ForeignKey(
        "device_inspections.id", use_alter=True, name="fk_latest_inspection"
    ))
    field_sources = Column(JSONB, nullable=False, default=dict)
    first_seen_at = Column(DateTime(timezone=True), nullable=False)
    last_seen_at = Column(DateTime(timezone=True), nullable=False)
    revision = Column(BigInteger, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class Identifier(Base):
    """一台设备可持有多个标识，双卡号码共享 IMEI 命名空间。"""

    __tablename__ = "device_identifiers"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    device_id = Column(BigInteger, ForeignKey("devices.id"), nullable=False, index=True)
    namespace = Column(Text, nullable=False)
    identifier_type = Column(Text, nullable=False)
    identifier_value = Column(Text, nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)
    first_seen_at = Column(DateTime(timezone=True), nullable=False)
    last_seen_at = Column(DateTime(timezone=True), nullable=False)
    __table_args__ = (
        Index("uq_active_identifier", namespace, identifier_type, identifier_value,
              unique=True, postgresql_where=is_active.is_(True)),
    )


class Event:
    """按可信来源和客户端事件编号去重，保留业务时间与接收时间。"""

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    uuid: Mapped[UUID] = mapped_column(unique=True)
    device_id = Column(BigInteger, ForeignKey("devices.id"), nullable=False)
    source = Column(Text, nullable=False)
    event_id: Mapped[UUID]
    schema_version = Column(Integer, nullable=False)
    received_at = Column(DateTime(timezone=True), server_default=func.now())
    payload_hash = Column(String(64), nullable=False)


class Snapshot(Event, Base):
    """按实际读取事件保存设备信息和当时的商品映射。"""

    __tablename__ = "device_snapshots"
    __table_args__ = (
        UniqueConstraint("source", "event_id"),
        Index("ix_snapshot_history", "device_id", "captured_at", "id"),
    )

    event_type = Column(Text, nullable=False)
    captured_at = Column(DateTime(timezone=True), nullable=False)
    payload = Column(JSONB, nullable=False)
    mapped_attributes = Column(JSONB, nullable=False)


class Inspection(Event, Base):
    """保存完成的质检，允许引用的设备快照稍后到达。"""

    __tablename__ = "device_inspections"
    __table_args__ = (
        UniqueConstraint("source", "event_id"),
        Index("ix_inspection_history", "device_id", "completed_at", "id"),
        Index("ix_snapshot_reference", "snapshot_source", "snapshot_event_id"),
    )

    snapshot_id = Column(BigInteger, ForeignKey("device_snapshots.id"))
    snapshot_source = Column(Text)
    snapshot_event_id: Mapped[UUID | None]
    plan_id = Column(BigInteger)
    plan_version = Column(Text)
    plan_snapshot = Column(JSONB)
    operator_id = Column(Text)
    status = Column(Text, nullable=False)
    grade = Column(Text)
    remark = Column(Text)
    counts = Column(JSONB, nullable=False)
    started_at = Column(DateTime(timezone=True))
    completed_at = Column(DateTime(timezone=True), nullable=False)
    report = Column(JSONB, nullable=False)
    processing_status = Column(Text, nullable=False)


class OutboxEvent(Base):
    """同事务记录后续处理所需的编号，不复制原始设备数据。"""

    __tablename__ = "outbox_events"
    __table_args__ = (
        UniqueConstraint("event_type", "aggregate_id", "revision"),
        Index("ix_outbox_pending", "status", "next_retry_at"),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    event_type = Column(Text, nullable=False)
    aggregate_id = Column(BigInteger, nullable=False)
    revision = Column(BigInteger, nullable=False)
    status = Column(Text, default="pending", nullable=False)
    retry_count = Column(Integer, default=0, nullable=False)
    next_retry_at = Column(DateTime(timezone=True), server_default=func.now())
    created_at = Column(DateTime(timezone=True), server_default=func.now())
