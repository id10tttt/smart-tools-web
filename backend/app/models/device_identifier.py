from datetime import datetime
from typing import Optional, Self

from pydantic import ConfigDict, Field, model_validator
from sqlalchemy import BigInteger, Boolean, Column, DateTime, ForeignKey, Index, Text, text
from sqlmodel import Field as TableField, SQLModel

from .base import Base


class Identifier(Base, table=True):
    """一台设备可持有多个标识，双卡号码共享 IMEI 命名空间。"""

    __tablename__ = "device_identifiers"

    device_id: int = TableField(sa_column=Column(BigInteger, ForeignKey("devices.id"), nullable=False, index=True))
    namespace: str = TableField(sa_column=Column(Text, nullable=False))
    identifier_type: str = TableField(sa_column=Column(Text, nullable=False))
    identifier_value: str = TableField(sa_column=Column(Text, nullable=False))
    is_active: bool = TableField(default=True, sa_column=Column(Boolean, nullable=False, default=True))
    first_seen_at: datetime = TableField(sa_column=Column(DateTime(timezone=True), nullable=False))
    last_seen_at: datetime = TableField(sa_column=Column(DateTime(timezone=True), nullable=False))
    __table_args__ = (
        Index("uq_active_identifier", "namespace", "identifier_type", "identifier_value",
              unique=True, postgresql_where=text("is_active IS TRUE")),
    )


class Identity(SQLModel):
    """按厂商、设备类别限定序列号，默认按 Apple iPhone 查询。"""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    imei: Optional[str] = Field(None, pattern=r"^[0-9]{15}$")
    imei2: Optional[str] = Field(None, pattern=r"^[0-9]{15}$")
    serial_number: Optional[str] = Field(None, pattern=r"^[a-zA-Z0-9_-]{4,64}$")
    udid: Optional[str] = Field(None, min_length=1, max_length=128)
    manufacturer: str = Field("Apple", pattern=r"^[^:]{1,64}$")
    device_class: str = Field("iPhone", pattern=r"^[^:]{1,64}$")

    @model_validator(mode="after")
    def normalize(self) -> Self:
        """校验可建档标识并统一序列号大小写。"""
        if not (self.imei or self.imei2 or self.serial_number):
            raise ValueError("需要 IMEI 或序列号")
        if self.serial_number:
            self.serial_number = self.serial_number.upper()
        if self.udid:
            self.udid = self.udid.upper()
        return self

    def keys(self) -> set[tuple[str, str, str]]:
        """返回用于批量匹配的命名空间、类型和值。"""
        keys = {("", "imei", number) for number in (self.imei, self.imei2) if number}
        if self.serial_number:
            scope = f"{self.manufacturer}:{self.device_class}".casefold()
            keys.add((scope, "sn", self.serial_number))
        if self.udid:
            keys.add(("", "udid", self.udid))
        return keys
