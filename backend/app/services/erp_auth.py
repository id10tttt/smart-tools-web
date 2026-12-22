"""与 Android PDA 完全一致的 ERP 用户名/密码 RSA 加密登录与 JWT 令牌管理。"""

import json
import time
from dataclasses import dataclass
from typing import Optional

import httpx
from redis.asyncio import Redis
from redis.exceptions import RedisError

from app.core.rsa_crypto import encrypt_rsa_chunked

TOKEN_CACHE_KEY = "smart:erp:jwt:access_token"
DEFAULT_TTL_SECONDS = 1800
FAILURE_KEYWORDS = ("异常", "失效", "过期", "认证失败", "expired", "invalid", "unauthorized")


class ErpAuthError(RuntimeError):
    """ERP 登录或公钥获取失败。"""


@dataclass
class ErpLoginResult:
    """ERP 登录成功后返回的 JWT 及用户展示信息。"""

    access_token: str
    username: str
    display_name: str
    expire_seconds: int


def _extract_message(body: str) -> str:
    """提取 ERP 响应中的错误提示，兼容 message/msg/detail/error 嵌套结构。"""
    text = (body or "").strip()
    if not text:
        return ""
    try:
        root = json.loads(text)
    except ValueError:
        return text[:300]
    if not isinstance(root, dict):
        return str(root)[:300]
    for key in ("message", "msg", "detail"):
        val = root.get(key)
        if isinstance(val, str) and val.strip():
            return val.strip()[:300]
    err = root.get("error")
    if isinstance(err, str) and err.strip():
        return err.strip()[:300]
    if isinstance(err, dict):
        for key in ("message", "msg", "detail"):
            val = err.get(key)
            if isinstance(val, str) and val.strip():
                return val.strip()[:300]
    return ""


def is_erp_unauthorized_response(http_code: int, body: str) -> bool:
    """对齐 Android ApiResponseHandling.kt：识别 HTTP 401 或业务层 token 过期响应。"""
    if http_code == 401:
        return True
    try:
        root = json.loads((body or "").strip())
    except ValueError:
        root = None
    if isinstance(root, dict) and root.get("code") == 401:
        return True
    message = _extract_message(body).lower()
    mentions_token = "access token" in message or "access_token" in message
    return mentions_token and any(word in message for word in FAILURE_KEYWORDS)


def _compute_ttl(raw_expire: Optional[int | float]) -> int:
    """将 ERP 返回的 expire（秒数或时间戳）转换为安全的本地缓存 TTL。"""
    if not isinstance(raw_expire, (int, float)) or raw_expire <= 0:
        return DEFAULT_TTL_SECONDS
    now = int(time.time())
    if raw_expire > now + 60:
        ttl = int(raw_expire - now)
    else:
        ttl = int(raw_expire)
    return max(60, min(ttl - 60, 43200))


async def login_erp_with_password(
    base_url: str,
    username: str,
    password: str,
    client: httpx.AsyncClient,
) -> ErpLoginResult:
    """通过 GET /api/v1/utils/rsa/public + POST /api/v1/user/login 获取 ERP JWT。"""
    base = base_url.rstrip("/")
    rsa_resp = await client.get(f"{base}/api/v1/utils/rsa/public")
    if rsa_resp.status_code != 200:
        raise ErpAuthError(f"获取 ERP RSA 公钥失败 (HTTP {rsa_resp.status_code})")
    try:
        rsa_json = rsa_resp.json()
    except ValueError as error:
        raise ErpAuthError("ERP 公钥响应格式无效") from error
    if rsa_json.get("state") == "error" or (rsa_json.get("code") not in (None, 200)):
        raise ErpAuthError(_extract_message(rsa_resp.text) or "获取 ERP 公钥失败")
    pem = ((rsa_json.get("data") or {}).get("rsa_public") or "").strip()
    if not pem:
        raise ErpAuthError("ERP 未返回有效的 RSA 公钥")

    plain = json.dumps(
        {"timestamp": int(time.time() * 1000), "username": username, "password": password},
        separators=(",", ":"),
        ensure_ascii=False,
    ).encode("utf-8")
    encrypted = encrypt_rsa_chunked(pem, plain)

    login_resp = await client.post(
        f"{base}/api/v1/user/login",
        json={"data": encrypted},
        headers={"Content-Type": "application/json"},
    )
    if login_resp.status_code != 200:
        raise ErpAuthError(_extract_message(login_resp.text) or f"ERP 登录失败 (HTTP {login_resp.status_code})")
    try:
        login_json = login_resp.json()
    except ValueError as error:
        raise ErpAuthError("ERP 登录响应格式无效") from error
    if login_json.get("state") == "error" or (login_json.get("code") not in (None, 200)):
        raise ErpAuthError(_extract_message(login_resp.text) or "用户名或密码错误")

    data = login_json.get("data") or {}
    token = (data.get("access_token") or "").strip()
    if not token:
        raise ErpAuthError("ERP 登录响应缺少 access_token")
    display_name = (data.get("name") or data.get("login") or username).strip()
    login_name = (data.get("login") or username).strip()
    return ErpLoginResult(
        access_token=token,
        username=login_name,
        display_name=display_name,
        expire_seconds=_compute_ttl(data.get("expire")),
    )


async def get_cached_erp_token(
    base_url: str,
    username: str,
    password: str,
    client: httpx.AsyncClient,
    cache: Optional[Redis] = None,
    force_refresh: bool = False,
) -> str:
    """获取 ERP JWT，优先命中 Redis 缓存；失效时强制重新登录刷新。"""
    if cache is not None and not force_refresh:
        try:
            cached = await cache.get(TOKEN_CACHE_KEY)
            if cached:
                return cached
        except RedisError:
            pass

    result = await login_erp_with_password(base_url, username, password, client)
    if cache is not None:
        try:
            await cache.set(TOKEN_CACHE_KEY, result.access_token, ex=result.expire_seconds)
        except RedisError:
            pass
    return result.access_token


async def clear_cached_erp_token(cache: Optional[Redis]) -> None:
    """清理已失效的 ERP JWT 缓存。"""
    if cache is None:
        return
    try:
        await cache.delete(TOKEN_CACHE_KEY)
    except RedisError:
        pass
