from datetime import datetime
from typing import Optional

from sqlalchemy import BigInteger, Column, DateTime, Index, Integer, Numeric, Text, func, text
from sqlmodel import Field as TableField

from .base import Base


class RequestLog(Base, table=True):
    """记录所有 API 请求的脱敏审计日志，供内部控制台检索与排障。"""

    __tablename__ = "api_request_logs"
    __table_args__ = (
        Index("ix_request_logs_created", "created_at", "id"),
        Index("ix_request_logs_status", "status_code", "id"),
        Index("ix_request_logs_imei", "imei", "id"),
        Index("ix_request_logs_method_created", "method", text("created_at DESC"), text("id DESC")),
        Index(
            "ix_request_logs_source_created",
            "source",
            text("created_at DESC"),
            text("id DESC"),
            postgresql_where=text("source IS NOT NULL"),
        ),
    )

    method: str = TableField(sa_column=Column(Text, nullable=False))
    path: str = TableField(sa_column=Column(Text, nullable=False))
    query_string: Optional[str] = TableField(default=None, sa_type=Text)
    source: Optional[str] = TableField(default=None, sa_type=Text)
    status_code: int = TableField(sa_column=Column(Integer, nullable=False))
    duration_ms: float = TableField(sa_column=Column(Numeric(10, 2), nullable=False))
    request_bytes: int = TableField(default=0, sa_column=Column(BigInteger, nullable=False, default=0))
    client_ip: Optional[str] = TableField(default=None, sa_type=Text)
    imei: Optional[str] = TableField(default=None, sa_type=Text)
    error_code: Optional[str] = TableField(default=None, sa_type=Text)
    request_body: Optional[str] = TableField(default=None, sa_type=Text)
    created_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now())
    )
