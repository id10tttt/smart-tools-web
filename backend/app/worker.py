"""Celery 定时唤醒数据库消费者、独立 ERP 质检报告同步队列与 Apple VPP 异步许可队列。"""

import asyncio

from celery import Celery
from celery.signals import after_setup_logger, after_setup_task_logger
import httpx
from redis.asyncio import Redis

from app.core.config import ServiceSettings
from app.core.db import session_factory
from app.services.catalog import (
    CATALOG_VERSION_KEY,
    load_catalog_from_db,
    sync_erp_catalog,
)
from app.services.erp_sync import drain_erp_sync
from app.services.erp_trace_pull import pull_erp_lot_traces
from app.services.outbox import cleanup, drain
from app.services.request_log import cleanup_request_logs
from app.services.vpp_client import AppleVppClient, TokenProvider
from app.services.vpp_service import (
    drain_due_tasks,
    enqueue_expired_licenses,
    process_single_task,
    sync_location_and_assets,
)
from app.services.worker_log import attach_redis_log_handler, silence_noisy_celery_loggers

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
        "smart.erp_trace_pull": {"queue": "erp_sync"},
        "smart.erp_catalog_sync": {"queue": "erp_sync"},
        "smart.vpp.*": {"queue": "vpp"},
    },
    beat_schedule={
        "drain": {"task": "smart.drain", "schedule": 2.0, "options": {"expires": 15}},
        "erp_sync": {"task": "smart.erp_sync", "schedule": 5.0, "options": {"expires": 30, "queue": "erp_sync"}},
        "erp_trace_pull": {
            "task": "smart.erp_trace_pull",
            "schedule": settings.ERP_TRACE_PULL_INTERVAL_SECONDS,
            "options": {"expires": max(int(settings.ERP_TRACE_PULL_INTERVAL_SECONDS), 30), "queue": "erp_sync"},
        },
        "erp_catalog_sync": {
            "task": "smart.erp_catalog_sync",
            "schedule": settings.ERP_CATALOG_SYNC_INTERVAL_SECONDS,
            "options": {"expires": max(int(settings.ERP_CATALOG_SYNC_INTERVAL_SECONDS), 60), "queue": "erp_sync"},
        },
        "cleanup": {"task": "smart.cleanup", "schedule": 3600.0},
        "vpp_drain": {"task": "smart.vpp.drain", "schedule": 3.0, "options": {"expires": 20, "queue": "vpp"}},
        "vpp_expire": {"task": "smart.vpp.expire", "schedule": 300.0, "options": {"expires": 240, "queue": "vpp"}},
    },
)


@after_setup_logger.connect
def _setup_worker_root_logger(**_kwargs) -> None:
    """Celery 初始化根 logger 后挂载 Redis Stream 采集器并压低高频调度噪音。"""
    attach_redis_log_handler(settings.redis_url)


@after_setup_task_logger.connect
def _setup_worker_task_logger(**_kwargs) -> None:
    """确保 task logger 初始化后仍保持高频调度噪音为 WARNING。"""
    silence_noisy_celery_loggers()


def _worker_session_factory():
    """Worker 任务使用轻量连接池，避免每次定时任务新建 20+30 大池耗尽 PostgreSQL max_connections。"""
    return session_factory(settings.database_url, pool_size=2, max_overflow=2, pool_pre_ping=False)


def _vpp_http_client() -> httpx.AsyncClient:
    return httpx.AsyncClient(
        timeout=settings.VPP_HTTP_TIMEOUT_SECONDS,
        limits=httpx.Limits(max_connections=30, max_keepalive_connections=10),
        trust_env=False,
    )


async def consume(prune: bool) -> int:
    """在独立事件循环内使用和释放异步连接，积压时连续消费。"""
    async with _worker_session_factory() as sessions:
        async with sessions() as session:
            if prune:
                outbox_deleted = await cleanup(session)
                logs_deleted = await cleanup_request_logs(session, settings.REQUEST_LOG_RETENTION_DAYS)
                return outbox_deleted + logs_deleted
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
        async with _worker_session_factory() as sessions:
            async with sessions() as session:
                return await drain_erp_sync(session, settings, cache=cache)
    finally:
        await cache.aclose()


async def consume_erp_trace_pull(force: bool = False) -> dict:
    """按 (write_date, id) 复合游标从 ERP 增量拉取批次详情与追溯生命周期。

    :param force: 是否忽略自动同步开关强制执行一次
    :return: 本轮同步汇总
    """
    if not settings.erp_sync_enabled:
        return {"skipped": True, "reason": "erp_not_configured"}
    cache = Redis.from_url(settings.redis_url, socket_connect_timeout=0.5, socket_timeout=0.5, decode_responses=True)
    try:
        async with _worker_session_factory() as sessions:
            async with sessions() as session:
                version = None
                try:
                    version = await cache.get(CATALOG_VERSION_KEY)
                except Exception:
                    version = None
                catalog = await load_catalog_from_db(session, version=version or "db")
                return await pull_erp_lot_traces(
                    session, settings, cache=cache, catalog=catalog, force=force
                )
    finally:
        await cache.aclose()


async def consume_erp_catalog_sync(force: bool = False) -> dict:
    """从 ERP 拉取设备型号、容量产品与颜色映射并刷新本地数据库表。"""
    if not settings.erp_mappings_url:
        return {"skipped": True, "reason": "erp_base_url_not_configured"}
    cache = Redis.from_url(settings.redis_url, socket_connect_timeout=0.5, socket_timeout=0.5, decode_responses=True)
    try:
        async with _worker_session_factory() as sessions:
            async with sessions() as session:
                summary, _ = await sync_erp_catalog(session, settings, cache=cache, force=force)
                return summary
    finally:
        await cache.aclose()


async def _run_vpp_task(task_id: int) -> bool:
    if not settings.vpp_enabled:
        return False
    provider = TokenProvider(settings.VPP_TOKEN_FILE, settings.VPP_CONTENT_TOKEN)
    async with _vpp_http_client() as http_client:
        client = AppleVppClient(provider, http_client)
        async with _worker_session_factory() as sessions:
            return await process_single_task(sessions, client, settings, task_id)


async def _run_vpp_drain() -> int:
    if not settings.vpp_enabled:
        return 0
    provider = TokenProvider(settings.VPP_TOKEN_FILE, settings.VPP_CONTENT_TOKEN)
    async with _vpp_http_client() as http_client:
        client = AppleVppClient(provider, http_client)
        async with _worker_session_factory() as sessions:
            return await drain_due_tasks(sessions, client, settings)


async def _run_vpp_expire() -> int:
    if not settings.vpp_enabled:
        return 0
    async with _worker_session_factory() as sessions:
        async with sessions() as session:
            return await enqueue_expired_licenses(session, settings)


async def _run_vpp_sync() -> dict:
    if not settings.vpp_enabled:
        return {"skipped": True}
    provider = TokenProvider(settings.VPP_TOKEN_FILE, settings.VPP_CONTENT_TOKEN)
    async with _vpp_http_client() as http_client:
        client = AppleVppClient(provider, http_client)
        async with _worker_session_factory() as sessions:
            return await sync_location_and_assets(sessions, client, settings)


@celery.task(name="smart.drain")
def process_events() -> int:
    """定期处理待投递事件和过期租约。"""
    return asyncio.run(consume(False))


@celery.task(name="smart.erp_sync", rate_limit=settings.ERP_SYNC_RATE_LIMIT)
def sync_erp_reports() -> int:
    """定期将质检报告单向同步至 ERP。"""
    return asyncio.run(consume_erp_sync())


@celery.task(name="smart.erp_trace_pull")
def pull_erp_traces(force: bool = False) -> dict:
    """定期或手动从 ERP 按 write_date 增量拉取批次详情及追溯节点。"""
    return asyncio.run(consume_erp_trace_pull(force=force))


@celery.task(name="smart.erp_catalog_sync")
def sync_erp_device_catalog(force: bool = False) -> dict:
    """定期或手动从 ERP 全量同步设备型号、容量与颜色映射表。"""
    return asyncio.run(consume_erp_catalog_sync(force=force))


@celery.task(name="smart.cleanup")
def cleanup_events() -> int:
    """定期清理已确认完成的过期事件及超过保留天数（默认 7 天）的请求日志。"""
    return asyncio.run(consume(True))


@celery.task(name="smart.vpp.process_task")
def vpp_process_task(task_id: int) -> bool:
    """立即推进单个 VPP 许可任务（由 API 创建任务或 Apple Webhook 触发）。"""
    return asyncio.run(_run_vpp_task(task_id))


@celery.task(name="smart.vpp.drain")
def vpp_drain_tasks() -> int:
    """定时批量提交回收任务并兜底推进待轮询/待核实的 VPP 任务。"""
    return asyncio.run(_run_vpp_drain())


@celery.task(name="smart.vpp.expire")
def vpp_expire_licenses() -> int:
    """定时扫描满 N 天到期的设备许可并批量入队回收。"""
    return asyncio.run(_run_vpp_expire())


@celery.task(name="smart.vpp.sync_assets")
def vpp_sync_assets() -> dict:
    """异步同步 Apple VPP 应用资产（由 ASSET_COUNT Webhook 触发）。"""
    return asyncio.run(_run_vpp_sync())
