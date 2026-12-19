from datetime import datetime
from typing import Optional

from sqlalchemy import BigInteger, Column, DateTime, Index, Integer, Text, UniqueConstraint, func
from sqlmodel import Field as TableField

from .base import Base


class OutboxEvent(Base, table=True):
    """同事务记录后续处理所需的编号，不复制原始设备数据。"""

    __tablename__ = "outbox_events"
    __table_args__ = (
        UniqueConstraint("event_type", "aggregate_id", "revision"),
        Index("ix_outbox_pending", "status", "next_retry_at"),
        Index("ix_outbox_lease", "status", "lease_until"),
        Index("ix_outbox_processed", "processed_at"),
    )

    event_type: str = TableField(sa_column=Column(Text, nullable=False))
    aggregate_id: int = TableField(sa_column=Column(BigInteger, nullable=False))
    revision: int = TableField(sa_column=Column(BigInteger, nullable=False))
    status: str = TableField(sa_column=Column(Text, default="pending", nullable=False))
    retry_count: int = TableField(default=0, sa_column=Column(Integer, default=0, nullable=False))
    lease_until: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    processed_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    last_error: Optional[str] = None
    next_retry_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now()))
    created_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now()))
