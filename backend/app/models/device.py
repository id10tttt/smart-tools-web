from datetime import datetime
from decimal import Decimal
from typing import Optional
from uuid import UUID, uuid4

from pydantic import ConfigDict, Field
from sqlalchemy import BigInteger, Column, DateTime, ForeignKey, Index, Integer, Numeric, String, Text, func, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field as TableField, SQLModel

from .base import Base


class Device(Base, table=True):
    """保存一台物理设备的当前有效值，字段来源按采集时间独立维护。"""

    __tablename__ = "devices"
    __table_args__ = (
        Index("uq_devices_imei", "imei", unique=True, postgresql_where=text("imei IS NOT NULL")),
        Index("uq_devices_imei2", "imei2", unique=True, postgresql_where=text("imei2 IS NOT NULL")),
        Index("ix_devices_created_id", text("created_at DESC"), text("id DESC")),
        Index("ix_devices_latest_grade", "latest_grade", postgresql_where=text("latest_grade IS NOT NULL")),
        Index(
            "ix_devices_latest_inspection_id",
            "latest_inspection_id",
            postgresql_where=text("latest_inspection_id IS NOT NULL"),
        ),
        Index(
            "ix_devices_has_report_created_id",
            text("created_at DESC"),
            text("id DESC"),
            postgresql_where=text("latest_inspection_id IS NOT NULL"),
        ),
    )

    uuid: UUID = TableField(default_factory=uuid4, unique=True)
    imei: Optional[str] = TableField(default=None, sa_column=Column(String(15)))
    imei2: Optional[str] = TableField(default=None, sa_column=Column(String(15)))
    serial_number: Optional[str] = TableField(default=None, sa_type=Text)
    udid: Optional[str] = TableField(default=None, sa_type=Text)
    manufacturer: Optional[str] = TableField(default=None, sa_type=Text)
    device_class: Optional[str] = TableField(default=None, sa_type=Text)
    product_type: Optional[str] = TableField(default=None, sa_type=Text)
    hardware_model: Optional[str] = TableField(default=None, sa_type=Text)
    marketing_name: Optional[str] = TableField(default=None, sa_type=Text)
    product_name: Optional[str] = TableField(default=None, sa_type=Text)
    sku: Optional[str] = TableField(default=None, sa_type=Text)
    erp_product_id: Optional[int] = TableField(default=None, sa_column=Column(BigInteger))
    regulatory_model: Optional[str] = TableField(default=None, sa_type=Text)
    model_number: Optional[str] = TableField(default=None, sa_type=Text)
    model_number_raw: Optional[str] = TableField(default=None, sa_type=Text)
    version: Optional[str] = TableField(default=None, sa_type=Text)
    color: Optional[str] = TableField(default=None, sa_type=Text)
    enclosure_color_code: Optional[str] = TableField(default=None, sa_type=Text)
    device_color_code: Optional[str] = TableField(default=None, sa_type=Text)
    total_disk_capacity: Optional[int] = TableField(default=None, sa_column=Column(BigInteger))
    storage_label: Optional[str] = TableField(default=None, sa_type=Text)
    mapping_version: Optional[str] = TableField(default=None, sa_type=Text)
    mapping_status: Optional[str] = TableField(default=None, sa_type=Text)
    product_version: Optional[str] = TableField(default=None, sa_type=Text)
    build_version: Optional[str] = TableField(default=None, sa_type=Text)
    activation_state: Optional[str] = TableField(default=None, sa_type=Text)
    battery_capacity: Optional[Decimal] = TableField(default=None, sa_column=Column(Numeric(6, 2)))
    cycle_count: Optional[int] = TableField(default=None, sa_column=Column(Integer))
    mlb_serial_number: Optional[str] = TableField(default=None, sa_type=Text)
    battery_serial_number: Optional[str] = TableField(default=None, sa_type=Text)
    front_camera_serial_number: Optional[str] = TableField(default=None, sa_type=Text)
    back_camera_serial_number: Optional[str] = TableField(default=None, sa_type=Text)
    oem_status: Optional[str] = TableField(default=None, sa_type=Text)
    mdm_status: Optional[str] = TableField(default=None, sa_type=Text)
    icloud_status: Optional[str] = TableField(default=None, sa_type=Text)
    latest_grade: Optional[str] = TableField(default=None, sa_type=Text)
    latest_inspection_status: Optional[str] = TableField(default=None, sa_type=Text)
    latest_inspected_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    latest_snapshot_id: Optional[int] = TableField(default=None, sa_column=Column(BigInteger, ForeignKey(
        "device_snapshots.id", use_alter=True, name="fk_latest_snapshot"
    )))
    latest_inspection_id: Optional[int] = TableField(default=None, sa_column=Column(BigInteger, ForeignKey(
        "device_inspections.id", use_alter=True, name="fk_latest_inspection"
    )))
    field_sources: dict = TableField(default_factory=dict, sa_column=Column(JSONB, nullable=False, default=dict))
    first_seen_at: datetime = TableField(sa_column=Column(DateTime(timezone=True), nullable=False))
    last_seen_at: datetime = TableField(sa_column=Column(DateTime(timezone=True), nullable=False))
    revision: int = TableField(default=0, sa_column=Column(BigInteger, nullable=False, default=0))
    created_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now()))
    updated_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now()))


class Product(SQLModel):
    """容量映射结果，商品编号仅用于内部对照。"""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    sku: Optional[str] = None
    default_code: Optional[str] = None
    product_name: Optional[str] = None
    product_id: Optional[int] = Field(None, gt=0, lt=2**63)
    storage_label: Optional[str] = None


class ModelMapping(SQLModel):
    """按原始字节数和颜色代码读取同一机型的映射。"""

    model_config = ConfigDict(extra="forbid")
    marketing_name: Optional[str] = None
    storage: dict[str, Product] = Field(default_factory=dict)
    colors: dict[str, str] = Field(default_factory=dict)


class Catalog(SQLModel):
    """服务启动时校验的商品字典。"""

    model_config = ConfigDict(extra="forbid")
    version: str
    models: dict[str, ModelMapping]
