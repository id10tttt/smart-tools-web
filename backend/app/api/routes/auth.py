"""FastAPI 公钥下发、Turnstile 人机校验、登录防爆破限流与基于 ERP 账号的内部控制台登录接口。"""

import json
import logging
from typing import Optional

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import ConfigDict, Field
from redis.exceptions import RedisError
from sqlmodel import SQLModel

from app.api.deps import authenticate
from app.core.security import issue_console_jwt
from app.services.erp_auth import ErpAuthError, login_erp_with_password

logger = logging.getLogger(__name__)
router = APIRouter(tags=["auth"])
TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"


class ConsoleLoginInput(SQLModel):
    """控制台登录请求（外层已由全局中间件强制 RSA 解密）。"""

    model_config = ConfigDict(extra="allow", str_strip_whitespace=True)
    username: str = Field(min_length=1, max_length=128)
    password: str = Field(min_length=1, max_length=256)
    turnstile_token: Optional[str] = Field(default=None, max_length=4096)


def _client_ip(request: Request) -> str:
    return (
        request.headers.get("cf-connecting-ip")
        or request.headers.get("x-real-ip")
        or (request.headers.get("x-forwarded-for", "").split(",")[0].strip() or "")
        or (request.client.host if request.client else "unknown")
    )


async def _check_login_rate_limit(request: Request, ip: str, username: str) -> None:
    """按 IP 与账号双维度检查登录失败频率，防止暴力破解。"""
    cache = getattr(request.app.state, "cache", None)
    if not cache:
        return
    settings = request.app.state.settings
    max_attempts = settings.LOGIN_RATE_LIMIT_MAX_ATTEMPTS
    ip_key = f"smart:auth:fail:ip:{ip}"
    user_key = f"smart:auth:fail:user:{username.lower()}"
    try:
        ip_fails, user_fails = await cache.mget(ip_key, user_key)
    except RedisError:
        return
    if (ip_fails and int(ip_fails) >= max_attempts) or (user_fails and int(user_fails) >= max_attempts):
        raise HTTPException(
            429,
            "登录尝试过于频繁，请稍后再试",
            headers={"Retry-After": str(settings.LOGIN_RATE_LIMIT_WINDOW_SECONDS)},
        )


async def _record_login_failure(request: Request, ip: str, username: str) -> None:
    cache = getattr(request.app.state, "cache", None)
    if not cache:
        return
    window = request.app.state.settings.LOGIN_RATE_LIMIT_WINDOW_SECONDS
    script = "local n=redis.call('INCR', KEYS[1]); if n==1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end; return n"
    try:
        await cache.eval(script, 1, f"smart:auth:fail:ip:{ip}", window)
        await cache.eval(script, 1, f"smart:auth:fail:user:{username.lower()}", window)
    except RedisError:
        pass


async def _clear_login_failure(request: Request, username: str) -> None:
    cache = getattr(request.app.state, "cache", None)
    if not cache:
        return
    try:
        await cache.delete(f"smart:auth:fail:user:{username.lower()}")
    except RedisError:
        pass


async def _verify_turnstile(
    secret_key: str,
    token: Optional[str],
    remote_ip: str,
    client: httpx.AsyncClient,
) -> None:
    """向 Cloudflare Turnstile siteverify 接口执行服务端一次性令牌校验。"""
    if not token or not token.strip():
        raise HTTPException(400, "请先完成人机安全验证")
    try:
        resp = await client.post(
            TURNSTILE_VERIFY_URL,
            data={
                "secret": secret_key,
                "response": token.strip(),
                "remoteip": remote_ip,
            },
            timeout=6.0,
        )
        data = resp.json()
    except Exception as exc:
        logger.warning("Cloudflare Turnstile 校验请求异常: %s", type(exc).__name__)
        raise HTTPException(502, "人机安全验证服务暂不可用，请稍后重试") from exc

    if not isinstance(data, dict) or data.get("success") is not True:
        logger.warning("Cloudflare Turnstile 校验未通过 ip=%s errors=%s", remote_ip, data.get("error-codes"))
        raise HTTPException(400, "人机安全验证未通过，请刷新后重试")


@router.get("/utils/rsa/public")
async def rsa_public_key(request: Request):
    """返回 FastAPI 托管的 2048 位 RSA 公钥（与 ERP 公钥接口结构一致，进程内预序列化缓存）。"""
    rsa = request.app.state.rsa
    cached_pem = getattr(request.app.state, "_rsa_public_cache_pem", None)
    cached_body = getattr(request.app.state, "_rsa_public_cache_body", None)
    if cached_body is None or cached_pem != rsa.public_key_pem:
        cached_body = json.dumps(
            {
                "code": 200,
                "state": "success",
                "data": {"rsa_public": rsa.public_key_pem},
            },
            separators=(",", ":"),
        ).encode("utf-8")
        request.app.state._rsa_public_cache_pem = rsa.public_key_pem
        request.app.state._rsa_public_cache_body = cached_body
    return Response(
        content=cached_body,
        media_type="application/json",
        headers={"Cache-Control": "public, max-age=300"},
    )


@router.get("/auth/config")
async def auth_config(request: Request):
    """返回控制台登录所需的公开安全配置（如是否启用 Cloudflare Turnstile 及 Site Key）。"""
    settings = request.app.state.settings
    payload = {
        "turnstile_enabled": settings.turnstile_enabled,
        "turnstile_site_key": settings.TURNSTILE_SITE_KEY if settings.turnstile_enabled else None,
    }
    return Response(
        content=json.dumps(payload, separators=(",", ":")).encode("utf-8"),
        media_type="application/json",
        headers={"Cache-Control": "public, max-age=60"},
    )


@router.post("/auth/login")
async def console_login(body: ConsoleLoginInput, request: Request):
    """通过限流、Turnstile 人机校验与 ERP 用户名/密码校验后签发内部控制台 JWT。"""
    settings = request.app.state.settings
    if not settings.ERP_BASE_URL:
        raise HTTPException(503, "认证服务暂不可用")

    ip = _client_ip(request)
    await _check_login_rate_limit(request, ip, body.username)

    http_client = getattr(request.app.state, "erp_http_client", None)
    owns_client = http_client is None
    client = http_client or httpx.AsyncClient(timeout=settings.ERP_SYNC_TIMEOUT_SECONDS)
    try:
        if settings.turnstile_enabled and settings.TURNSTILE_SECRET_KEY:
            try:
                await _verify_turnstile(settings.TURNSTILE_SECRET_KEY, body.turnstile_token, ip, client)
            except HTTPException:
                await _record_login_failure(request, ip, body.username)
                raise

        erp_user = await login_erp_with_password(settings.ERP_BASE_URL, body.username, body.password, client)
    except HTTPException:
        raise
    except ErpAuthError as error:
        await _record_login_failure(request, ip, body.username)
        raise HTTPException(401, "用户名或密码错误") from error
    except Exception as error:
        raise HTTPException(502, "认证服务暂不可用，请稍后重试") from error
    finally:
        if owns_client:
            await client.aclose()

    await _clear_login_failure(request, body.username)
    token, expires_in = issue_console_jwt(
        settings.jwt_signing_secret,
        erp_user.username,
        erp_user.display_name,
        settings.CONSOLE_JWT_EXPIRE_SECONDS,
    )
    request.state.auth_source = f"console:{erp_user.username}"
    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_in": expires_in,
        "user": {
            "username": erp_user.username,
            "name": erp_user.display_name,
        },
    }


@router.get("/auth/me")
async def console_me(request: Request, source: str = Depends(authenticate)):
    """返回当前会话对应的控制台用户信息。"""
    user = getattr(request.state, "console_user", None)
    if user:
        return {"username": user["sub"], "name": user.get("name", user["sub"]), "role": "console"}
    return {"username": source, "name": source, "role": source}
