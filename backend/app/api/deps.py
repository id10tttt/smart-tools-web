"""路由共享的会话、调用身份和请求限制。"""

from collections.abc import AsyncIterator
from typing import Annotated, Optional

from fastapi import Depends, HTTPException, Query, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import Field
from redis.exceptions import RedisError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import MAX_BATCH
from app.core.security import resolve_source

bearer = HTTPBearer(auto_error=False)
BatchBody = Annotated[list[dict], Field(min_length=1, max_length=MAX_BATCH)]
Limit = Annotated[int, Query(ge=1, le=MAX_BATCH)]


async def get_db(request: Request) -> AsyncIterator[AsyncSession]:
    """为单个请求分配独立异步数据库会话。"""
    async with request.app.state.sessions() as session:
        yield session


async def authenticate(
    request: Request, credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer)
) -> str:
    """从可信配置解析来源，不使用请求体决定身份。"""
    if credentials:
        source = resolve_source(credentials.credentials, request.app.state.settings.smart_tokens)
        if source:
            return source
    raise HTTPException(401, "需要身份认证")


async def require_reader(request: Request, source: str = Depends(authenticate)) -> str:
    """只允许内部读取方查看档案与历史报文。"""
    if source != "reader":
        raise HTTPException(403, "无权访问")
    cache = request.app.state.cache
    limit = request.app.state.settings.read_limit_per_minute
    if cache and limit:
        try:
            count = await cache.eval(
                "local n=redis.call('INCR', KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n",
                1, "smart:reader:requests",
            )
        except RedisError:
            # 仅受信任的内部读取可降级回源，写入不依赖缓存。
            return source
        if count > limit:
            raise HTTPException(429, "读取请求过于频繁")
    return source


async def require_source(source: str = Depends(authenticate)) -> str:
    """阻止只读令牌提交设备数据。"""
    if source == "reader":
        raise HTTPException(403, "无权访问")
    return source


SessionDep = Annotated[AsyncSession, Depends(get_db)]
CurrentSource = Annotated[str, Depends(require_source)]
