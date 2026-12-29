"""设备型号、容量产品与颜色映射表（单版本全量同步自 ERP）。"""

from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, Index, Text, func
from sqlmodel import Field as TableField

from .base import Base


class DeviceModelMapping(Base, table=True):
    """机型标识（ProductType / device_sku）到营销名称与系列的当前映射。"""

    __tablename__ = "device_model_mappings"
    __table_args__ = (
        Index("uq_device_model_mappings_device_sku", "device_sku", unique=True),
    )

    device_sku: str = TableField(sa_type=Text)
    marketing_name: Optional[str] = TableField(default=None, sa_type=Text)
    display_name: Optional[str] = TableField(default=None, sa_type=Text)
    series: Optional[str] = TableField(default=None, sa_type=Text)
    updated_at: Optional[datetime] = TableField(
        default=None,
        sa_type=DateTime(timezone=True),
        sa_column_kwargs={"server_default": func.now(), "onupdate": func.now()},
    )


class DeviceProductMapping(Base, table=True):
    """机型 + 原始磁盘容量字节数到产品名称与内部 SKU 的当前映射。"""

    __tablename__ = "device_product_mappings"
    __table_args__ = (
        Index("uq_device_product_mappings_sku_storage", "device_sku", "storage", unique=True),
    )

    device_sku: str = TableField(sa_type=Text)
    storage: str = TableField(sa_type=Text)
    storage_label: Optional[str] = TableField(default=None, sa_type=Text)
    sku: Optional[str] = TableField(default=None, sa_type=Text)
    default_code: Optional[str] = TableField(default=None, sa_type=Text)
    product_name: Optional[str] = TableField(default=None, sa_type=Text)
    updated_at: Optional[datetime] = TableField(
        default=None,
        sa_type=DateTime(timezone=True),
        sa_column_kwargs={"server_default": func.now(), "onupdate": func.now()},
    )


class DeviceColorMapping(Base, table=True):
    """机型 + 颜色代码（忽略大小写）到标准颜色名称的当前映射。"""

    __tablename__ = "device_color_mappings"
    __table_args__ = (
        Index("uq_device_color_mappings_sku_code", "device_sku", "color_code", unique=True),
    )

    device_sku: str = TableField(sa_type=Text)
    color_code: str = TableField(sa_type=Text)
    color: str = TableField(sa_type=Text)
    updated_at: Optional[datetime] = TableField(
        default=None,
        sa_type=DateTime(timezone=True),
        sa_column_kwargs={"server_default": func.now(), "onupdate": func.now()},
    )
