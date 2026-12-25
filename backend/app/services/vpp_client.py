"""Apple VPP (Apps and Books v2) 异步协议客户端与校验工具，不依赖数据库或 Web 框架。"""

from __future__ import annotations

import base64
import binascii
from dataclasses import dataclass, field
from datetime import UTC, datetime
from email.utils import parsedate_to_datetime
import json
from pathlib import Path
import re
from typing import Any, Optional
from urllib.parse import urlsplit

import httpx

APPLE_VPP_BASE_URL = "https://vpp.itunes.apple.com/mdm/v2/"
SENSITIVE_KEYS = frozenset({"authorization", "contenttoken", "notificationauthtoken", "stoken", "token"})
# Apple VPP 幂等类错误码：9616=设备已分配许可，9610=许可未分配/不存在
IDEMPOTENT_ASSOCIATE_ERROR_CODES = frozenset({"9616"})
IDEMPOTENT_DISASSOCIATE_ERROR_CODES = frozenset({"9610"})

ALLOWED_ENDPOINTS = frozenset({
    ("GET", "assets"),
    ("GET", "assignments"),
    ("GET", "status"),
    ("GET", "client/config"),
    ("POST", "client/config"),
    ("POST", "assets/associate"),
    ("POST", "assets/disassociate"),
})


class VppError(Exception):
    """Apple VPP 调用或协议错误（已脱敏，不含令牌原文）。"""

    def __init__(
        self,
        message: str,
        *,
        retryable: bool = False,
        retry_after: int = 10,
        error_code: Optional[str] = None,
        http_status: Optional[int] = None,
    ):
        super().__init__(message)
        self.retryable = retryable
        self.retry_after = retry_after
        self.error_code = error_code
        self.http_status = http_status


@dataclass(frozen=True)
class TokenInfo:
    """解码后的 Apple 内容令牌及元数据。"""

    raw_token: str
    organization_name: str
    expires_at: datetime


@dataclass(frozen=True)
class EventStatusResult:
    """解析后的 Apple 异步事件状态。"""

    state: str  # pending | complete | failed
    event_type: str
    num_requested: int
    num_completed: int
    failures: list[dict[str, Any]] = field(default_factory=list)
    raw_redacted: dict[str, Any] = field(default_factory=dict)


def redact_payload(data: Any, content_token: Optional[str] = None) -> Any:
    """递归脱敏 Apple 响应和 Webhook 报文中的凭据字段。"""
    if isinstance(data, dict):
        return {
            key: "[REDACTED]" if key.lower() in SENSITIVE_KEYS else redact_payload(val, content_token)
            for key, val in data.items()
        }
    if isinstance(data, list):
        return [redact_payload(item, content_token) for item in data]
    if isinstance(data, str) and content_token and content_token in data:
        return data.replace(content_token, "[REDACTED]")
    return data


def decode_content_token(content_token: str) -> TokenInfo:
    """校验并解码 Apple Base64 `.vpptoken` 内容令牌。"""
    raw = (content_token or "").strip()
    if not raw:
        raise ValueError("Apple 内容令牌不能为空")
    try:
        payload = json.loads(base64.b64decode(raw, validate=True))
        exp_raw = str(payload["expDate"]).replace("Z", "+00:00")
        exp_raw = re.sub(r"([+-][0-9]{2})([0-9]{2})$", r"\1:\2", exp_raw)
        expires_at = datetime.fromisoformat(exp_raw)
        if not payload.get("token") or expires_at.tzinfo is None:
            raise ValueError("缺少 token 或时区")
        return TokenInfo(
            raw_token=raw,
            organization_name=str(payload.get("orgName") or ""),
            expires_at=expires_at.astimezone(UTC),
        )
    except (ValueError, KeyError, TypeError, AttributeError, binascii.Error) as exc:
        raise ValueError("Apple 内容令牌格式或到期时间无效") from exc


class TokenProvider:
    """按文件 mtime/size 缓存内容令牌，文件续期替换后自动热加载。"""

    def __init__(self, token_file: Optional[Path] = None, content_token: Optional[str] = None):
        self._token_file = token_file
        self._env_token = content_token
        self._cached_sig: Optional[tuple[int, int]] = None
        self._cached_info: Optional[TokenInfo] = None

    def get(self) -> TokenInfo:
        """返回有效的 TokenInfo，过期或不可读时抛出 VppError。"""
        if self._token_file is not None:
            path = Path(self._token_file)
            try:
                stat = path.stat()
                sig = (stat.st_mtime_ns, stat.st_size)
                if self._cached_info is None or self._cached_sig != sig:
                    raw = path.read_text(encoding="utf-8").strip()
                    self._cached_info = decode_content_token(raw)
                    self._cached_sig = sig
            except (OSError, ValueError) as exc:
                raise VppError("无法读取有效的 Apple 内容令牌文件", error_code="token_unreadable") from exc
            info = self._cached_info
        elif self._env_token:
            if self._cached_info is None:
                try:
                    self._cached_info = decode_content_token(self._env_token)
                except ValueError as exc:
                    raise VppError("环境变量中的 Apple 内容令牌无效", error_code="token_invalid") from exc
            info = self._cached_info
        else:
            raise VppError("未配置 VPP_TOKEN_FILE 或 VPP_CONTENT_TOKEN", error_code="token_missing")

        if info.expires_at <= datetime.now(UTC):
            raise VppError("Apple 内容令牌已过期，请更新 .vpptoken 文件", error_code="token_expired")
        return info


def normalize_serial(serial_number: str) -> str:
    """标准化并校验 Apple 设备序列号。"""
    value = str(serial_number or "").strip().upper()
    if not re.fullmatch(r"[A-Z0-9]{8,20}", value):
        raise ValueError("设备序列号格式无效（需 8~20 位字母数字）")
    return value


def normalize_imei(imei: Optional[str]) -> Optional[str]:
    """校验可选的 15 位数字 IMEI。"""
    if imei is None or str(imei).strip() == "":
        return None
    value = str(imei).strip()
    if not re.fullmatch(r"[0-9]{15}", value):
        raise ValueError("IMEI 必须是 15 位数字")
    return value


def package_origin(url: str) -> tuple[str, int]:
    """校验正式包 URL 必须为合法 HTTPS，返回 (hostname, port)。"""
    if not isinstance(url, str) or not url or any(ch.isspace() for ch in url):
        raise ValueError("正式包地址必须使用有效的 HTTPS URL")
    parsed = urlsplit(url)
    if (
        parsed.scheme != "https"
        or not parsed.hostname
        or parsed.username is not None
        or parsed.password is not None
        or parsed.fragment
    ):
        raise ValueError("正式包地址必须使用有效的 HTTPS URL")
    return parsed.hostname, parsed.port if parsed.port is not None else 443


def is_manifest_url(url: Optional[str]) -> bool:
    """判断地址是否为 .json 清单文件。"""
    if not isinstance(url, str) or not url:
        return False
    try:
        return urlsplit(url).path.lower().endswith(".json")
    except ValueError:
        return False


def validate_package_metadata(
    version: Optional[str], url: Optional[str], sha256: Optional[str]
) -> None:
    """校验直链正式包元数据完整性。"""
    if not any((version, url, sha256)):
        return
    if not url:
        raise ValueError("请填写 HTTPS 下载地址")
    package_origin(url)
    if is_manifest_url(url):
        return
    if (
        not isinstance(version, str)
        or not version
        or not isinstance(sha256, str)
        or not re.fullmatch(r"[0-9a-fA-F]{64}", sha256)
    ):
        raise ValueError("非清单直链必须同时提供 version、HTTPS url 和 64 位 SHA-256")


def validate_manifest_snapshot(
    snapshot: dict[str, Any], manifest_url: str, adam_id: str, bundle_id: Optional[str]
) -> tuple[str, str, str, str]:
    """核对桌面端提交的包快照与当前应用清单源、adamId、bundleId 一致。"""
    if (
        not isinstance(snapshot, dict)
        or snapshot.get("manifest_url") != manifest_url
        or str(snapshot.get("adam_id") or "") != adam_id
    ):
        raise ValueError("包快照的 manifest_url 或 adam_id 与应用配置不符")
    version = snapshot.get("version")
    url = snapshot.get("url")
    digest = snapshot.get("sha256")
    pkg_bundle = snapshot.get("bundle_id")
    if (
        not isinstance(version, str)
        or len(version) > 128
        or not re.fullmatch(r"[0-9]+(?:\.[0-9]+)*", version)
        or not isinstance(pkg_bundle, str)
        or len(pkg_bundle) > 255
        or not re.fullmatch(r"[A-Za-z0-9.-]+", pkg_bundle)
        or (bundle_id and pkg_bundle != bundle_id)
    ):
        raise ValueError("包快照中的 version 或 bundle_id 无效")
    validate_package_metadata(version, url, digest)
    if package_origin(url) != package_origin(manifest_url) or not urlsplit(url).path.lower().endswith(
        (".zip", ".ipa")
    ):
        raise ValueError("正式包下载地址必须与清单同源且为 .ipa/.zip 文件")
    return version, url, digest.lower(), pkg_bundle


def parse_retry_after(header_value: Optional[str], default: int = 10) -> int:
    """解析 HTTP Retry-After 头（支持秒数或 HTTP 日期）。"""
    if not header_value:
        return default
    try:
        seconds = int(header_value)
    except (ValueError, TypeError):
        try:
            seconds = int((parsedate_to_datetime(header_value) - datetime.now(UTC)).total_seconds())
        except (ValueError, TypeError, OverflowError):
            seconds = default
    return max(2, min(seconds, 3600))


def extract_next_page(data: dict[str, Any], current_page: int) -> Optional[int]:
    """校验 Apple 分页元数据并返回下一页索引，缺页时抛错。"""
    try:
        total = int(data["totalPages"])
        reported = int(data["currentPageIndex"])
        value = data.get("nextPageIndex")
        if reported != current_page or total < 0 or current_page < 0:
            raise ValueError()
        if total and current_page >= total:
            raise ValueError()
        if not total and current_page:
            raise ValueError()
        if value is None and current_page + 1 < total:
            value = current_page + 1
        if value is not None:
            value = int(value)
            if value <= current_page or value >= total:
                raise ValueError()
        return value
    except (ValueError, KeyError, TypeError) as exc:
        raise VppError("Apple 分页响应格式无效", retryable=True, error_code="invalid_pagination") from exc


def has_device_assignment(
    data: dict[str, Any], adam_id: str, pricing_param: str, serial_number: str
) -> bool:
    """精确匹配设备序列号 + adamId + pricingParam。"""
    rows = data.get("assignments")
    if rows is None:
        return False
    if not isinstance(rows, list) or any(not isinstance(row, dict) for row in rows):
        raise VppError("Apple assignments 响应格式无效", retryable=True, error_code="invalid_assignments")
    return any(
        str(row.get("adamId")) == adam_id
        and row.get("pricingParam") == pricing_param
        and str(row.get("serialNumber") or "").upper() == serial_number
        for row in rows
    )


def parse_event_status(
    data: dict[str, Any], expected_type: str, content_token: Optional[str] = None
) -> EventStatusResult:
    """解析 Apple GET /mdm/v2/status 响应，保留结构化失败信息。"""
    event_type = str(data.get("eventType") or "")
    if event_type and event_type != expected_type:
        raise VppError(
            f"Apple 事件类型不匹配（期望 {expected_type}，实际 {event_type}）",
            error_code="event_type_mismatch",
        )
    raw_status = str(data.get("eventStatus") or "").upper()
    num_requested = int(data.get("numRequested") or 0)
    num_completed = int(data.get("numCompleted") or 0)
    failures = data.get("failures") if isinstance(data.get("failures"), list) else []
    redacted = redact_payload(data, content_token)

    if raw_status in ("PENDING", "IN_PROGRESS"):
        state = "pending"
    elif raw_status == "COMPLETE":
        state = "complete"
    else:
        state = "failed"
    return EventStatusResult(
        state=state,
        event_type=event_type or expected_type,
        num_requested=num_requested,
        num_completed=num_completed,
        failures=failures,
        raw_redacted=redacted,
    )


def is_idempotent_failure(operation: str, error_code: Optional[str]) -> bool:
    """判断 Apple 返回的错误码是否属于幂等状态（已分配/已回收），应转入 verify 核对。"""
    if not error_code:
        return False
    code = str(error_code).strip()
    if operation == "assign":
        return code in IDEMPOTENT_ASSOCIATE_ERROR_CODES
    if operation == "revoke":
        return code in IDEMPOTENT_DISASSOCIATE_ERROR_CODES
    return False


class AppleVppClient:
    """基于共享 httpx.AsyncClient 的 Apple VPP v2 异步客户端（复用连接池、禁止重定向）。"""

    def __init__(self, token_provider: TokenProvider, http_client: httpx.AsyncClient):
        self._token_provider = token_provider
        self._http = http_client

    @property
    def token_provider(self) -> TokenProvider:
        return self._token_provider

    async def call(
        self,
        method: str,
        endpoint: str,
        *,
        params: Optional[dict[str, Any]] = None,
        payload: Optional[dict[str, Any]] = None,
    ) -> tuple[dict[str, Any], dict[str, Any]]:
        """发出单次 Apple VPP 请求，返回 (raw_data, redacted_data)。"""
        if (method, endpoint) not in ALLOWED_ENDPOINTS:
            raise VppError(f"不支持的 Apple VPP 操作: {method} {endpoint}", error_code="unsupported_endpoint")
        token_info = self._token_provider.get()
        try:
            response = await self._http.request(
                method,
                APPLE_VPP_BASE_URL + endpoint,
                params=params,
                json=payload,
                headers={"Authorization": f"Bearer {token_info.raw_token}"},
                follow_redirects=False,
            )
        except httpx.HTTPError as exc:
            raise VppError(
                f"Apple 网络请求异常: {type(exc).__name__}",
                retryable=True,
                retry_after=5,
                error_code="network_error",
            ) from None

        data: Any = None
        try:
            data = response.json()
        except ValueError:
            data = None

        if response.status_code != 200:
            retryable = response.status_code == 429 or response.status_code >= 500
            err_num = str(data.get("errorNumber")) if isinstance(data, dict) and data.get("errorNumber") else None
            err_msg = data.get("errorMessage") if isinstance(data, dict) else None
            detail = f"Apple HTTP {response.status_code}"
            if err_num:
                detail += f" (errorNumber={err_num}" + (f": {err_msg}" if err_msg else "") + ")"
            raise VppError(
                detail,
                retryable=retryable,
                retry_after=parse_retry_after(response.headers.get("Retry-After")),
                error_code=err_num or f"http_{response.status_code}",
                http_status=response.status_code,
            )

        if not isinstance(data, dict):
            raise VppError("Apple 返回非 JSON 对象响应", retryable=True, error_code="invalid_json")

        if data.get("errorNumber"):
            err_num = str(data["errorNumber"])
            err_msg = str(data.get("errorMessage") or "")
            raise VppError(
                f"Apple 错误 {err_num}: {err_msg}".strip(": "),
                retryable=False,
                error_code=err_num,
                http_status=200,
            )

        return data, redact_payload(data, token_info.raw_token)

    async def get_client_config(self) -> tuple[dict[str, Any], dict[str, Any]]:
        return await self.call("GET", "client/config")

    async def update_client_config(
        self,
        *,
        service_id: str,
        service_name: str,
        notification_url: Optional[str] = None,
        notification_auth_token: Optional[str] = None,
        notification_types: Optional[list[str]] = None,
        metadata: str = "smart-tools-vpp-2.0",
    ) -> tuple[dict[str, Any], dict[str, Any]]:
        payload: dict[str, Any] = {
            "mdmInfo": {"id": service_id, "name": service_name, "metadata": metadata},
        }
        if notification_url:
            payload["notificationUrl"] = notification_url
        if notification_auth_token:
            payload["notificationAuthToken"] = notification_auth_token
        if notification_types:
            payload["notificationTypes"] = notification_types
        return await self.call("POST", "client/config", payload=payload)

    async def get_assets(self, page_index: int = 0) -> tuple[dict[str, Any], dict[str, Any]]:
        return await self.call(
            "GET",
            "assets",
            params={"pageIndex": page_index, "productType": "App", "deviceAssignable": "true"},
        )

    async def get_assignments(
        self,
        *,
        serial_number: str,
        adam_id: Optional[str] = None,
        pricing_param: Optional[str] = None,
        page_index: int = 0,
    ) -> tuple[dict[str, Any], dict[str, Any]]:
        params: dict[str, Any] = {"serialNumber": serial_number, "pageIndex": page_index}
        if adam_id:
            params["adamId"] = adam_id
        if pricing_param:
            params["pricingParam"] = pricing_param
        return await self.call("GET", "assignments", params=params)

    async def associate_assets(
        self, *, adam_id: str, pricing_param: str, serial_numbers: list[str]
    ) -> tuple[dict[str, Any], dict[str, Any]]:
        return await self.call(
            "POST",
            "assets/associate",
            payload={
                "assets": [{"adamId": adam_id, "pricingParam": pricing_param}],
                "serialNumbers": serial_numbers,
            },
        )

    async def disassociate_assets(
        self, *, adam_id: str, pricing_param: str, serial_numbers: list[str]
    ) -> tuple[dict[str, Any], dict[str, Any]]:
        return await self.call(
            "POST",
            "assets/disassociate",
            payload={
                "assets": [{"adamId": adam_id, "pricingParam": pricing_param}],
                "serialNumbers": serial_numbers,
            },
        )

    async def get_event_status(self, event_id: str) -> tuple[dict[str, Any], dict[str, Any]]:
        return await self.call("GET", "status", params={"eventId": event_id})
