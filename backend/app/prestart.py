"""启动前检查 PostgreSQL 连接就绪，供 prestart.sh 在执行 Alembic 迁移前调用。"""

import asyncio
import logging
import sys

from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

from app.core.config import ServiceSettings

logging.basicConfig(level=logging.INFO, format="%(levelname)s [prestart] %(message)s")
logger = logging.getLogger(__name__)

MAX_TRIES = 30
WAIT_SECONDS = 2


async def wait_for_db() -> None:
    settings = ServiceSettings()
    engine = create_async_engine(settings.database_url, pool_pre_ping=True)
    try:
        for attempt in range(1, MAX_TRIES + 1):
            try:
                async with engine.connect() as conn:
                    await conn.execute(text("SELECT 1"))
                logger.info("PostgreSQL 连接就绪")
                return
            except Exception as error:
                logger.warning("等待 PostgreSQL 就绪 (%d/%d): %s", attempt, MAX_TRIES, type(error).__name__)
                await asyncio.sleep(WAIT_SECONDS)
        logger.error("PostgreSQL 在 %d 秒内未就绪，退出 prestart", MAX_TRIES * WAIT_SECONDS)
        sys.exit(1)
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(wait_for_db())
