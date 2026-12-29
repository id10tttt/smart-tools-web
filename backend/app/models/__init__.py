"""集中注册设备服务的数据表。"""

from .base import Base
from .device import Device
from .device_attachment import Attachment
from .device_catalog import DeviceColorMapping, DeviceModelMapping, DeviceProductMapping
from .device_identifier import Identifier
from .device_inspection import Inspection
from .device_snapshot import Snapshot
from .erp_sync import ErpSyncJob
from .outbox_event import OutboxEvent
from .request_log import RequestLog
from .vpp import VppApp, VppLicense, VppLocation, VppTask, VppWebhookEvent

__all__ = [
    "Attachment",
    "Base",
    "Device",
    "DeviceColorMapping",
    "DeviceModelMapping",
    "DeviceProductMapping",
    "ErpSyncJob",
    "Identifier",
    "Inspection",
    "RequestLog",
    "Snapshot",
    "OutboxEvent",
    "VppApp",
    "VppLicense",
    "VppLocation",
    "VppTask",
    "VppWebhookEvent",
]
