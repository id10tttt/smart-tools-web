"""服务进程内共享异步连接池。"""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine


@asynccontextmanager
async def session_factory(database_url: str) -> AsyncIterator[async_sessionmaker[AsyncSession]]:
    """提供请求级会话工厂，进程退出时释放连接，不创建或变更表。"""
    engine = create_async_engine(
        database_url, pool_pre_ping=True, pool_size=5, max_overflow=5, hide_parameters=True
    )
    try:
        yield async_sessionmaker(engine, expire_on_commit=False)
    finally:
        await engine.dispose()
