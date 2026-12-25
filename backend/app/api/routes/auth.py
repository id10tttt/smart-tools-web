"""FastAPI 公钥下发与基于 ERP 账号的内部控制台登录接口。"""

import json

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import ConfigDict, Field
from sqlmodel import SQLModel

from app.api.deps import authenticate
from app.core.security import issue_console_jwt
from app.services.erp_auth import ErpAuthError, login_erp_with_password

router = APIRouter(tags=["auth"])


class ConsoleLoginInput(SQLModel):
    """控制台登录请求（外层已由全局中间件强制 RSA 解密）。"""

    model_config = ConfigDict(extra="allow", str_strip_whitespace=True)
    username: str = Field(min_length=1, max_length=128)
    password: str = Field(min_length=1, max_length=256)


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


@router.post("/auth/login")
async def console_login(body: ConsoleLoginInput, request: Request):
    """通过 ERP 用户名/密码登录校验，验证通过后签发内部控制台 JWT。"""
    settings = request.app.state.settings
    if not settings.ERP_BASE_URL:
        raise HTTPException(503, "认证服务暂不可用")

    http_client = getattr(request.app.state, "erp_http_client", None)
    owns_client = http_client is None
    client = http_client or httpx.AsyncClient(timeout=settings.ERP_SYNC_TIMEOUT_SECONDS)
    try:
        erp_user = await login_erp_with_password(settings.ERP_BASE_URL, body.username, body.password, client)
    except ErpAuthError as error:
        raise HTTPException(401, "用户名或密码错误") from error
    except Exception as error:
        raise HTTPException(502, "认证服务暂不可用，请稍后重试") from error
    finally:
        if owns_client:
            await client.aclose()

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
