"""Celery 定时唤醒数据库消费者，消息中不携带设备数据。"""

import asyncio

from celery import Celery

from app.core.config import ServiceSettings
from app.core.db import session_factory
from app.services.outbox import cleanup, drain

settings = ServiceSettings()
if not settings.redis_url:
    raise ValueError("Worker 和 Beat 必须配置 REDIS_HOST")

celery = Celery("smart_tools", broker=settings.redis_url)
celery.conf.update(
    task_ignore_result=True,
    worker_prefetch_multiplier=1,
    broker_connection_retry_on_startup=True,
    beat_schedule={
        "drain": {"task": "smart.drain", "schedule": 2.0, "options": {"expires": 15}},
        "cleanup": {"task": "smart.cleanup", "schedule": 3600.0},
    },
)


async def consume(prune: bool) -> int:
    """在独立事件循环内使用和释放异步连接，积压时连续消费。"""
    async with session_factory(settings.database_url) as sessions:
        async with sessions() as session:
            if prune:
                return await cleanup(session)
            total = 0
            for _ in range(10):
                count = await drain(session)
                if not count:
                    break
                total += count
            return total


@celery.task(name="smart.drain")
def process_events() -> int:
    """定期处理待投递事件和过期租约。"""
    return asyncio.run(consume(False))


@celery.task(name="smart.cleanup")
def cleanup_events() -> int:
    """定期清理已确认完成的过期任务。"""
    return asyncio.run(consume(True))
