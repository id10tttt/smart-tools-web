"""内部接口的事件契约与身份规范化。"""

import math
import re
from datetime import UTC, datetime, timedelta
from typing import Any, Literal, Self
from uuid import UUID

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, field_validator, model_validator


class Identity(BaseModel):
    """按厂商、设备类别限定序列号，默认按 Apple iPhone 查询。"""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    imei: str | None = Field(None, pattern=r"^[0-9]{15}$")
    imei2: str | None = Field(None, pattern=r"^[0-9]{15}$")
    serial_number: str | None = Field(None, pattern=r"^[a-zA-Z0-9_-]{4,64}$")
    udid: str | None = Field(None, min_length=1, max_length=128)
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


class EventInput(BaseModel):
    """校验事件信封，拒绝包含凭据或原始系统日志的报文。"""

    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    schema_version: Literal[1]
    event_id: UUID
    source: str = Field(pattern=r"^[a-zA-Z0-9_.-]{1,64}$")

    @model_validator(mode="before")
    @classmethod
    def check_payload(cls, data: Any) -> Any:
        """限制嵌套深度并拒绝敏感字段，避免将凭据带入历史。"""
        stack = [(data, 0)]
        while stack:
            value, depth = stack.pop()
            if depth > 20:
                raise ValueError("嵌套过深")
            if isinstance(value, dict):
                for key, child in value.items():
                    name = re.sub("[^a-z0-9]", "", key.lower())
                    if "\x00" in key or name.endswith((
                        "password", "token", "secret", "apikey", "rawlines", "authorization",
                        "privatekey", "wifi", "credentials", "wifipsk", "wifipassphrase",
                    )):
                        raise ValueError("包含敏感字段")
                    stack.append((child, depth + 1))
            elif isinstance(value, list):
                stack.extend((item, depth + 1) for item in value)
            elif isinstance(value, float) and not math.isfinite(value):
                raise ValueError("数值超出范围")
            elif isinstance(value, str) and "\x00" in value:
                raise ValueError("包含无效字符")
        return data


def event_time(value: datetime) -> datetime:
    """转换带时区的业务时间，拒绝过大的客户端时钟偏差。"""
    if value > datetime.now(UTC) + timedelta(minutes=10):
        raise ValueError("时间超出范围")
    return value.astimezone(UTC)


class SnapshotInput(EventInput):
    """一次设备读取，可携带完整快照和检测扩展。"""

    captured_at: AwareDatetime
    event_type: Literal["device_read", "activation", "inspection", "repair_check", "import"]
    device_info: dict
    device_snapshot: dict = Field(default_factory=dict)
    extensions: dict = Field(default_factory=dict)

    _time = field_validator("captured_at")(event_time)


class Report(BaseModel):
    """保留客户端扩展检测项及原始备注。"""

    model_config = ConfigDict(extra="allow")
    completed_at: AwareDatetime
    started_at: AwareDatetime | None = None
    tests: dict[str, dict] = Field(default_factory=dict)
    grading_items: list[dict] = Field(default_factory=list)
    grade: str | None = None
    remark: str | None = None

    _time = field_validator("completed_at")(event_time)


class Plan(BaseModel):
    """质检方案标识及无凭据的项目清单。"""

    model_config = ConfigDict(extra="forbid")
    id: int = Field(gt=0, lt=2**63)
    version: str
    enabled_steps: list[str] | None = None
    step_defect_ids: dict[str, list[int]] | None = None


class InspectionInput(EventInput):
    """一次已完成质检，引用已有快照或携带独立读取内容。"""

    inspection_id: UUID
    imei: str | None = None
    imei2: str | None = None
    serial_number: str | None = None
    manufacturer: str | None = None
    device_class: str | None = None
    snapshot_source: str | None = Field(None, pattern=r"^[a-zA-Z0-9_.-]{1,64}$")
    snapshot_event_id: UUID | None = None
    content: dict = Field(default_factory=dict)
    plan: Plan | None = None
    operator_id: str | None = None
    report: Report

    @model_validator(mode="after")
    def check_reference(self) -> Self:
        """检查快照引用完整性和质检时间顺序。"""
        if bool(self.snapshot_source) != bool(self.snapshot_event_id):
            raise ValueError("快照引用不完整")
        if self.report.started_at and self.report.started_at > self.report.completed_at:
            raise ValueError("开始时间晚于完成时间")
        return self


class Product(BaseModel):
    """容量映射结果，商品编号仅用于内部对照。"""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    sku: str | None = None
    default_code: str | None = None
    product_name: str | None = None
    product_id: int | None = Field(None, gt=0, lt=2**63)
    storage_label: str | None = None


class ModelMapping(BaseModel):
    """按原始字节数和颜色代码读取同一机型的映射。"""

    model_config = ConfigDict(extra="forbid")
    marketing_name: str | None = None
    storage: dict[str, Product] = Field(default_factory=dict)
    colors: dict[str, str] = Field(default_factory=dict)


class Catalog(BaseModel):
    """服务启动时校验的商品字典。"""

    model_config = ConfigDict(extra="forbid")
    version: str
    models: dict[str, ModelMapping]
