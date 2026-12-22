"""Celery 定时唤醒数据库消费者与独立 ERP 质检报告同步队列，消息中不携带设备数据。"""

import asyncio

from celery import Celery
from redis.asyncio import Redis

from app.core.config import ServiceSettings
from app.core.db import session_factory
from app.services.erp_sync import drain_erp_sync
from app.services.outbox import cleanup, drain

settings = ServiceSettings()
if not settings.redis_url:
    raise ValueError("Worker 和 Beat 必须配置 REDIS_HOST")

celery = Celery("smart_tools", broker=settings.redis_url)
celery.conf.update(
    task_ignore_result=True,
    worker_prefetch_multiplier=1,
    broker_connection_retry_on_startup=True,
    task_routes={
        "smart.erp_sync": {"queue": "erp_sync"},
    },
    beat_schedule={
        "drain": {"task": "smart.drain", "schedule": 2.0, "options": {"expires": 15}},
        "erp_sync": {"task": "smart.erp_sync", "schedule": 5.0, "options": {"expires": 30, "queue": "erp_sync"}},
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


async def consume_erp_sync() -> int:
    """异步将已完成质检报告通过 ERP RSA+JWT 认证推送至 ERP。"""
    if not settings.erp_sync_enabled:
        return 0
    cache = Redis.from_url(settings.redis_url, socket_connect_timeout=0.5, socket_timeout=0.5, decode_responses=True)
    try:
        async with session_factory(settings.database_url) as sessions:
            async with sessions() as session:
                return await drain_erp_sync(session, settings, cache=cache)
    finally:
        await cache.aclose()


@celery.task(name="smart.drain")
def process_events() -> int:
    """定期处理待投递事件和过期租约。"""
    return asyncio.run(consume(False))


@celery.task(name="smart.erp_sync", rate_limit=settings.ERP_SYNC_RATE_LIMIT)
def sync_erp_reports() -> int:
    """定期将质检报告单向同步至 ERP。"""
    return asyncio.run(consume_erp_sync())


@celery.task(name="smart.cleanup")
def cleanup_events() -> int:
    """定期清理已确认完成的过期任务。"""
    return asyncio.run(consume(True))
