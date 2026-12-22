from datetime import datetime
from typing import Optional

from sqlalchemy import BigInteger, Column, DateTime, ForeignKey, Index, Integer, Text, func
from sqlmodel import Field as TableField

from .base import Base


class ErpSyncJob(Base, table=True):
    """独立记录质检报告向 ERP 的异步推送状态，不与内部物化任务耦合。"""

    __tablename__ = "erp_sync_jobs"
    __table_args__ = (
        Index("ix_erp_sync_pending", "status", "next_retry_at"),
        Index("ix_erp_sync_lease", "status", "lease_until"),
    )

    inspection_id: int = TableField(
        sa_column=Column(BigInteger, ForeignKey("device_inspections.id"), nullable=False, unique=True)
    )
    status: str = TableField(default="pending", sa_column=Column(Text, nullable=False, default="pending"))
    retry_count: int = TableField(default=0, sa_column=Column(Integer, nullable=False, default=0))
    lease_until: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    next_retry_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now())
    )
    synced_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    http_status: Optional[int] = TableField(default=None, sa_column=Column(Integer))
    last_error: Optional[str] = TableField(default=None, sa_type=Text)
    created_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now())
    )
    updated_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    )
