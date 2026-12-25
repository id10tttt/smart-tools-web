"""Apple VPP (Apps and Books v2) 位置、应用资产、设备许可、异步任务与 Webhook 审计表。"""

from datetime import datetime
from typing import Any, Optional
from uuid import UUID, uuid4

from sqlalchemy import (
    JSON,
    BigInteger,
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Text,
    UniqueConstraint,
    func,
)
from sqlmodel import Field as TableField

from .base import Base


class VppLocation(Base, table=True):
    """单位置 Apple Business 内容位置状态与服务注册元数据（不存令牌明文）。"""

    __tablename__ = "vpp_locations"

    apple_uid: Optional[str] = TableField(default=None, sa_column=Column(Text, unique=True))
    service_id: str = TableField(default_factory=lambda: str(uuid4()), sa_column=Column(Text, nullable=False))
    service_name: str = TableField(default="Smart Tools VPP Service", sa_column=Column(Text, nullable=False))
    organization_name: Optional[str] = TableField(default=None, sa_column=Column(Text))
    token_expires_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    client_registered: bool = TableField(default=False, sa_column=Column(Boolean, nullable=False, default=False))
    webhook_url: Optional[str] = TableField(default=None, sa_column=Column(Text))
    subscribed_notifications: Optional[list[str]] = TableField(default=None, sa_column=Column(JSON))
    last_sync_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    last_error: Optional[str] = TableField(default=None, sa_column=Column(Text))
    created_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now())
    )
    updated_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    )


class VppApp(Base, table=True):
    """Apple Business 应用资产与正式包元数据。"""

    __tablename__ = "vpp_apps"
    __table_args__ = (
        UniqueConstraint("adam_id", "pricing_param", name="uq_vpp_apps_asset"),
    )

    adam_id: str = TableField(sa_column=Column(Text, nullable=False))
    pricing_param: str = TableField(default="STDQ", sa_column=Column(Text, nullable=False, default="STDQ"))
    name: str = TableField(sa_column=Column(Text, nullable=False))
    active: bool = TableField(default=True, sa_column=Column(Boolean, nullable=False, default=True))
    bundle_id: Optional[str] = TableField(default=None, sa_column=Column(Text))
    device_assignable: bool = TableField(default=False, sa_column=Column(Boolean, nullable=False, default=False))
    revocable: bool = TableField(default=False, sa_column=Column(Boolean, nullable=False, default=False))
    available_count: int = TableField(default=0, sa_column=Column(Integer, nullable=False, default=0))
    assigned_count: int = TableField(default=0, sa_column=Column(Integer, nullable=False, default=0))
    package_url: Optional[str] = TableField(default=None, sa_column=Column(Text))
    package_version: Optional[str] = TableField(default=None, sa_column=Column(Text))
    package_sha256: Optional[str] = TableField(default=None, sa_column=Column(Text))
    last_sync_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    created_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now())
    )
    updated_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    )


class VppTask(Base, table=True):
    """异步许可分配/回收任务及桌面端 USB 安装回报记录。"""

    __tablename__ = "vpp_tasks"
    __table_args__ = (
        Index("ix_vpp_tasks_due", "status", "operation", "next_run_at"),
        Index("ix_vpp_tasks_lease", "status", "lease_until"),
        Index("ix_vpp_tasks_event", "apple_event_id"),
        Index("ix_vpp_tasks_device", "app_id", "serial_number", "status"),
    )

    task_uuid: UUID = TableField(default_factory=uuid4, unique=True, index=True)
    request_key: str = TableField(sa_column=Column(Text, nullable=False, unique=True))
    app_id: int = TableField(sa_column=Column(BigInteger, ForeignKey("vpp_apps.id"), nullable=False))
    serial_number: str = TableField(sa_column=Column(Text, nullable=False, index=True))
    device_imei: Optional[str] = TableField(default=None, sa_column=Column(Text))
    station_id: Optional[str] = TableField(default=None, sa_column=Column(Text))
    operation: str = TableField(sa_column=Column(Text, nullable=False))  # assign | revoke
    status: str = TableField(default="queued", sa_column=Column(Text, nullable=False, default="queued"))
    # queued -> submitted -> verifying -> ready (-> installed | install_failed) / revoked / failed
    apple_event_id: Optional[str] = TableField(default=None, sa_column=Column(Text))
    attempts: int = TableField(default=0, sa_column=Column(Integer, nullable=False, default=0))
    verify_attempts: int = TableField(default=0, sa_column=Column(Integer, nullable=False, default=0))
    next_run_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now())
    )
    lease_until: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    deadline_at: datetime = TableField(sa_column=Column(DateTime(timezone=True), nullable=False))
    error_code: Optional[str] = TableField(default=None, sa_column=Column(Text))
    error_message: Optional[str] = TableField(default=None, sa_column=Column(Text))
    last_apple_response: Optional[dict[str, Any]] = TableField(default=None, sa_column=Column(JSON))

    # 固定包快照（创建任务时锁定，清单更新不影响进行中任务）
    package_manifest_url: Optional[str] = TableField(default=None, sa_column=Column(Text))
    package_version: Optional[str] = TableField(default=None, sa_column=Column(Text))
    package_url: Optional[str] = TableField(default=None, sa_column=Column(Text))
    package_sha256: Optional[str] = TableField(default=None, sa_column=Column(Text))
    bundle_id: Optional[str] = TableField(default=None, sa_column=Column(Text))

    # 桌面端 USB 安装结果回报
    installed_version: Optional[str] = TableField(default=None, sa_column=Column(Text))
    install_error: Optional[str] = TableField(default=None, sa_column=Column(Text))
    installed_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))

    completed_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    created_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now())
    )
    updated_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    )


class VppLicense(Base, table=True):
    """按应用与设备序列号记录 Apple 核实后的最新许可台账。"""

    __tablename__ = "vpp_licenses"
    __table_args__ = (
        UniqueConstraint("app_id", "serial_number", name="uq_vpp_licenses_device_app"),
        Index("ix_vpp_licenses_expire", "state", "expires_at"),
    )

    app_id: int = TableField(sa_column=Column(BigInteger, ForeignKey("vpp_apps.id"), nullable=False))
    serial_number: str = TableField(sa_column=Column(Text, nullable=False, index=True))
    device_imei: Optional[str] = TableField(default=None, sa_column=Column(Text, index=True))
    state: str = TableField(default="unknown", sa_column=Column(Text, nullable=False, default="unknown"))
    # unknown | assigned | revoked
    verified_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    expires_at: Optional[datetime] = TableField(default=None, sa_column=Column(DateTime(timezone=True)))
    last_event_id: Optional[str] = TableField(default=None, sa_column=Column(Text))
    last_task_id: Optional[int] = TableField(default=None, sa_column=Column(BigInteger, ForeignKey("vpp_tasks.id")))
    created_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now())
    )
    updated_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    )


class VppWebhookEvent(Base, table=True):
    """Apple VPP Webhook 回调幂等去重与脱敏审计表。"""

    __tablename__ = "vpp_webhook_events"
    __table_args__ = (
        Index("ix_vpp_webhook_event_id", "apple_event_id"),
    )

    notification_id: str = TableField(sa_column=Column(Text, nullable=False, unique=True))
    notification_type: str = TableField(sa_column=Column(Text, nullable=False))
    apple_uid: Optional[str] = TableField(default=None, sa_column=Column(Text))
    apple_event_id: Optional[str] = TableField(default=None, sa_column=Column(Text))
    result: Optional[str] = TableField(default=None, sa_column=Column(Text))
    payload: dict[str, Any] = TableField(sa_column=Column(JSON, nullable=False))
    processed: bool = TableField(default=False, sa_column=Column(Boolean, nullable=False, default=False))
    received_at: Optional[datetime] = TableField(
        default=None, sa_column=Column(DateTime(timezone=True), server_default=func.now())
    )
