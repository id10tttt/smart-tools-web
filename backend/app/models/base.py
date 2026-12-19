"""数据表共用的主键和上报事件字段。"""

from datetime import datetime
from typing import Optional
from uuid import UUID

from sqlalchemy import BigInteger, DateTime, String, Text, func
from sqlmodel import Field, SQLModel


class Base(SQLModel):
    """服务独立数据库的模型基类。"""

    id: Optional[int] = Field(default=None, sa_type=BigInteger, primary_key=True)


class Event(Base):
    """按可信来源和客户端事件编号去重，保留业务时间与接收时间。"""

    uuid: UUID = Field(unique=True)
    device_id: int = Field(sa_type=BigInteger, foreign_key="devices.id")
    source: str = Field(sa_type=Text)
    event_id: UUID
    schema_version: int
    received_at: Optional[datetime] = Field(
        default=None, sa_type=DateTime(timezone=True), sa_column_kwargs={"server_default": func.now()}
    )
    payload_hash: str = Field(sa_type=String(64))
