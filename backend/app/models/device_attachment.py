from datetime import datetime
from typing import Optional
from uuid import UUID, uuid4

from sqlalchemy import BigInteger, Column, DateTime, ForeignKey, Index, String, Text, func, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field as TableField

from .base import Base


class Attachment(Base, table=True):
    """仅保存附件元数据与 COS 对象索引，文件内容存储在腾讯云 COS。"""

    __tablename__ = "device_attachments"
    __table_args__ = (
        Index("ix_attachment_device_history", "device_id", "captured_at", "id"),
        Index("ix_attachment_inspection", "inspection_id", "id"),
        Index("ix_attachment_imei", "imei"),
        Index("ix_attachment_sn", "serial_number"),
        Index(
            "ix_attachment_active_captured",
            text("captured_at DESC"),
            text("id DESC"),
            postgresql_where=text("deleted_at IS NULL"),
        ),
        Index(
            "ix_attachment_active_category_captured",
            "category",
            text("captured_at DESC"),
            text("id DESC"),
            postgresql_where=text("deleted_at IS NULL"),
        ),
        Index(
            "ix_attachment_active_classification",
            text("(extra_metadata ->> 'classification')"),
            text("captured_at DESC"),
            text("id DESC"),
            postgresql_where=text("deleted_at IS NULL"),
        ),
    )

    uuid: UUID = TableField(default_factory=uuid4, unique=True)
    device_id: int = TableField(sa_column=Column(BigInteger, ForeignKey("devices.id"), nullable=False))
    inspection_id: Optional[int] = TableField(
        default=None, sa_column=Column(BigInteger, ForeignKey("device_inspections.id"))
    )
    source: str = TableField(sa_column=Column(Text, nullable=False))
    imei: Optional[str] = TableField(default=None, sa_column=Column(String(15)))
    serial_number: Optional[str] = TableField(default=None, sa_type=Text)
    category: str = TableField(default="general", sa_column=Column(Text, nullable=False))
    filename: str = TableField(sa_column=Column(Text, nullable=False))
    content_type: str = TableField(default="application/octet-stream", sa_column=Column(Text, nullable=False))
    size_bytes: int = TableField(sa_column=Column(BigInteger, nullable=False))
    sha256: str = TableField(sa_column=Column(String(64), nullable=False))
    bucket: str = TableField(sa_column=Column(Text, nullable=False))
    object_key: str = TableField(sa_column=Column(Text, nullable=False, unique=True))
    extra_metadata: dict = TableField(default_factory=dict, sa_column=Column(JSONB, nullable=False, default=dict))
    captured_at: datetime = TableField(sa_column=Column(DateTime(timezone=True), nullable=False))
    deleted_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    created_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now()))
