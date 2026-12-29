"""从不同版本的设备读取内容提取可追溯主档字段。"""

import re
from datetime import datetime
from decimal import Decimal, InvalidOperation
from typing import Union

from app.models.device import Device
from app.models.device_identifier import Identity
from app.models.device_inspection import InspectionInput
from app.models.device_snapshot import SnapshotInput

IDENTIFIERS = {
    "imei": ("IMEI", "InternationalMobileEquipmentIdentity"),
    "imei2": ("IMEI2",),
    "serial_number": ("SerialNumber",),
    "udid": ("UniqueDeviceID",),
    "manufacturer": ("Manufacturer",),
    "device_class": ("DeviceClass",),
}
TEXT_FIELDS = {
    "ProductType": "product_type", "HardwareModel": "hardware_model",
    "ModelNumber": "model_number_raw", "RegionInfo": "version",
    "DeviceEnclosureColor": "enclosure_color_code", "DeviceColor": "device_color_code",
    "ProductVersion": "product_version", "BuildVersion": "build_version",
    "ActivationState": "activation_state", "MLBSerialNumber": "mlb_serial_number",
    "BatterySerial": "battery_serial_number",
    "FrontCameraModuleSerialNumString": "front_camera_serial_number",
    "BackCameraModuleSerialNumString": "back_camera_serial_number",
}
REGULATORY_KEYS = ("RegulatoryModelNumber", "regulatory_model_number",
                   "regulatoryModelNumber", "regulatory_model")


def read_event(event: Union[SnapshotInput, InspectionInput]) -> tuple[Identity, dict]:
    """合并同次读取的兼容数据层，跨层标识不一致时拒绝。"""
    if isinstance(event, SnapshotInput):
        parts = [event.device_info, event.device_snapshot, event.extensions]
        header = {}
    else:
        report = event.report.model_dump()
        parts = [event.content, report.get("device"), report.get("device_info"), report]
        header = event.model_dump(exclude_none=True, include=set(IDENTIFIERS))
    root = parts[0]
    parts[1:1] = [root.get(k) for k in ("DeviceReadSnapshot", "DeviceSnapshot", "device_info")]
    sources = [p for p in parts if isinstance(p, dict)]
    for name, aliases in IDENTIFIERS.items():
        values = [s[k] for s in sources for k in aliases if s.get(k) not in (None, "")]
        if name in header:
            values.append(header[name])
        if values:
            if any(not isinstance(v, str) for v in values) or len({v.strip().upper() for v in values}) > 1:
                raise ValueError("身份信息冲突")
            header[name] = values[0]
    info = {k: v for s in reversed(sources) for k, v in s.items() if v not in (None, "")}
    return Identity.model_validate(header), extract_attributes(info, sources)


def extract_attributes(info: dict, sources: list[dict]) -> dict:
    """规范型号、版本和部件数据，未读到的字段不生成默认值。"""
    result = {}
    for key, field in TEXT_FIELDS.items():
        if key in info:
            value = info[key]
            if type(value) not in (str, int):
                raise ValueError("属性格式错误")
            if str(value).strip():
                result[field] = str(value).strip()
    regulatory = next((s[k] for s in sources for k in REGULATORY_KEYS
                       if isinstance(s.get(k), str) and s[k].strip()), None)
    if regulatory:
        result["regulatory_model"] = regulatory.strip().upper()
    if raw := result.get("model_number_raw"):
        match = re.fullmatch(r"([A-Z0-9]{5})([A-Z]{1,2}/[A-Z])", raw.upper())
        result["model_number"] = match[1] if match else raw
        if match and result.setdefault("version", match[2]).upper() != match[2]:
            result["version_conflict"] = True
    if "version" in result:
        result["version"] = result["version"].upper()
    for key, field, limit in (("CycleCount", "cycle_count", 1000000),
                              ("BatteryCapacity", "battery_capacity", 1000),
                              ("TotalDiskCapacity", "total_disk_capacity", 2**63 - 1)):
        if key not in info:
            continue
        try:
            number = Decimal(str(info[key]))
        except InvalidOperation as error:
            raise ValueError("无效读数") from error
        if not number.is_finite() or not 0 <= number <= limit:
            raise ValueError("读数超出范围")
        if key != "BatteryCapacity" and number != int(number):
            raise ValueError("需要整数读数")
        result[field] = float(number) if key == "BatteryCapacity" else int(number)
    context = info.get("ActivationReportContext")
    context = context if isinstance(context, dict) else {}
    extensions = context.get("extensions")
    extensions = extensions if isinstance(extensions, dict) else {}
    for key in ("OEM", "MDM", "iCloud"):
        check = info.get(key) or extensions.get(key) or context.get(key)
        if isinstance(check, dict) and isinstance(check.get("Status"), str) and check["Status"].strip():
            result[key.lower() + "_status"] = check["Status"].strip()
    return result


def map_product(values: dict, catalog: dict) -> dict:
    """按产品与原始容量精确查字典，并按机身色优先匹配标准颜色。"""
    model = catalog.get("models", {}).get(values.get("product_type"), {})
    product = model.get("storage", {}).get(str(values.get("total_disk_capacity")), {})
    colors = model.get("colors", {})
    color = next((colors[key] for code in (values.get("enclosure_color_code"), values.get("device_color_code"))
                  if code for key in (code, code.casefold()) if key in colors), None)
    sku = product.get("sku") or product.get("default_code")
    status = "matched" if color and sku else "partial" if color or sku else "unmapped"
    return {
        "color": color, "sku": sku, "marketing_name": model.get("marketing_name"),
        "product_name": product.get("product_name"), "erp_product_id": product.get("product_id"),
        "storage_label": product.get("storage_label"), "mapping_version": catalog.get("version"),
        "mapping_status": "conflict" if values.get("version_conflict") else status,
    }


def merge_attributes(device: Device, attrs: dict, at: datetime, reference: str, catalog: dict) -> None:
    """按字段比较实际时间，缺失不清空，时间相同但值不同则记冲突。"""
    sources = dict(device.field_sources)
    for key, value in attrs.items():
        if key == "version_conflict":
            continue
        previous = sources.get(key, {})
        if previous:
            old_time = datetime.fromisoformat(previous["at"])
            if at < old_time:
                continue
            old_value = getattr(device, key)
            if isinstance(old_value, Decimal):
                old_value = float(old_value)
            if at == old_time and old_value != value:
                sources[key] = {**previous, "conflict": reference}
                continue
            if at == old_time:
                continue
        setattr(device, key, value)
        sources[key] = {"at": at.isoformat(), "record": reference}
        if key == "version" and attrs.get("version_conflict"):
            sources[key]["conflict"] = reference
    device.field_sources = sources
    values = {key: getattr(device, key) for key in (
        "product_type", "total_disk_capacity", "enclosure_color_code", "device_color_code"
    )}
    values["version_conflict"] = sources.get("version", {}).get("conflict")
    for key, value in map_product(values, catalog).items():
        if value is not None or key in ("mapping_version", "mapping_status"):
            setattr(device, key, value)
