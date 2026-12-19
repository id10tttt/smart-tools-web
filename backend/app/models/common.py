"""采集与质检共用的请求约束。"""

import math
import re
from datetime import UTC, datetime, timedelta
from typing import Any, Literal
from uuid import UUID

from pydantic import ConfigDict, Field, model_validator
from sqlmodel import SQLModel


class EventInput(SQLModel):
    """校验事件信封，拒绝包含凭据或原始系统日志的报文。"""

    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    schema_version: Literal[1]
    event_id: UUID
    source: str = Field(pattern=r"^[a-zA-Z0-9_.-]{1,64}$")

    @model_validator(mode="before")
    @classmethod
    def check_payload(cls, data: Any) -> Any:
        """限制嵌套深度并拒绝敏感字段，避免将凭据带入历史。"""
        stack = [(data, ())]
        while stack:
            value, path = stack.pop()
            if len(path) > 20:
                raise ValueError("嵌套过深")
            if isinstance(value, dict):
                for key, child in value.items():
                    name = re.sub("[^a-z0-9]", "", key.lower())
                    # iOS 在报告和项目表中均使用 wifi 表示检测项，仍需检查其子字段。
                    if key == "wifi" and path in (("report",), ("report", "tests")):
                        stack.append((child, (*path, key)))
                        continue
                    if "\x00" in key or name.endswith((
                        "password", "token", "secret", "apikey", "rawlines", "authorization",
                        "privatekey", "wifi", "credentials", "wifipsk", "wifipassphrase",
                    )):
                        raise ValueError("包含敏感字段")
                    stack.append((child, (*path, key)))
            elif isinstance(value, list):
                stack.extend((item, (*path, "[]")) for item in value)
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
