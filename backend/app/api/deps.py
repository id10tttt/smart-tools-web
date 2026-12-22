"""路由共享的会话、JWT 身份校验和请求限制。"""

from collections.abc import AsyncIterator
from typing import Annotated, Optional

from fastapi import Depends, HTTPException, Query, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import Field
from redis.exceptions import RedisError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import MAX_BATCH
from app.core.security import verify_console_jwt

bearer = HTTPBearer(auto_error=False)
DEFAULT_LIMIT = 80
DEFAULT_PAGE = 1
MAX_PAGE_LIMIT = 200
BatchBody = Annotated[list[dict], Field(min_length=1, max_length=MAX_BATCH)]
Limit = Annotated[int, Query(ge=1, le=MAX_PAGE_LIMIT)]
Page = Annotated[int, Query(ge=1, le=10000)]


async def get_db(request: Request) -> AsyncIterator[AsyncSession]:
    """为单个请求分配独立异步数据库会话。"""
    async with request.app.state.sessions() as session:
        yield session


async def authenticate(
    request: Request, credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer)
) -> str:
    """校验内部控制台 JWT，未认证或过期返回 401。"""
    if credentials:
        settings = request.app.state.settings
        jwt_payload = verify_console_jwt(settings.jwt_signing_secret, credentials.credentials)
        if jwt_payload:
            request.state.auth_source = f"console:{jwt_payload['sub']}"
            request.state.console_user = jwt_payload
            return "console"
    raise HTTPException(401, "需要身份认证")


async def require_reader(request: Request, source: str = Depends(authenticate)) -> str:
    """仅允许已登录的控制台 JWT 访问档案、日志与同步运维接口。"""
    cache = request.app.state.cache
    limit = request.app.state.settings.read_limit_per_minute
    if cache and limit:
        try:
            count = await cache.eval(
                "local n=redis.call('INCR', KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n",
                1, "smart:reader:requests",
            )
        except RedisError:
            return source
        if count > limit:
            raise HTTPException(429, "读取请求过于频繁")
    return source


SessionDep = Annotated[AsyncSession, Depends(get_db)]
