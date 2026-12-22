"""FastAPI 公钥下发与基于 ERP 账号的内部控制台登录接口。"""

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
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
    """返回 FastAPI 托管的 2048 位 RSA 公钥（与 ERP 公钥接口结构一致）。"""
    return {
        "code": 200,
        "state": "success",
        "data": {"rsa_public": request.app.state.rsa.public_key_pem},
    }


@router.post("/auth/login")
async def console_login(body: ConsoleLoginInput, request: Request):
    """通过 ERP 用户名/密码登录校验，验证通过后签发内部控制台 JWT。"""
    settings = request.app.state.settings
    if not settings.ERP_BASE_URL:
        raise HTTPException(503, "未配置 ERP_BASE_URL，无法执行账号认证")

    http_client = getattr(request.app.state, "erp_http_client", None)
    owns_client = http_client is None
    client = http_client or httpx.AsyncClient(timeout=settings.ERP_SYNC_TIMEOUT_SECONDS)
    try:
        erp_user = await login_erp_with_password(settings.ERP_BASE_URL, body.username, body.password, client)
    except ErpAuthError as error:
        raise HTTPException(401, str(error)) from error
    except Exception as error:
        raise HTTPException(502, "连接 ERP 认证服务失败") from error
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
