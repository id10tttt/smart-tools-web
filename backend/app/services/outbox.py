"""通过短租约领取数据库事件，明细写入与完成确认处于同一事务。"""

import logging
from datetime import UTC, datetime, timedelta

from sqlalchemy import delete, or_, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Inspection, OutboxEvent, Snapshot
from app.models.device_inspection import InspectionItem
from app.services.inspection_items import item_rows

MAX_ATTEMPTS = 8
BATCH_SIZE = 100
logger = logging.getLogger(__name__)


async def claim(session: AsyncSession) -> list[tuple[int, int]]:
    """跳过其他进程持有的锁，重领中断后过期的任务。"""
    now = datetime.now(UTC)
    query = select(OutboxEvent).where(or_(
        (OutboxEvent.status == "pending") & (OutboxEvent.next_retry_at <= now),
        (OutboxEvent.status == "running") & (OutboxEvent.lease_until <= now),
    )).order_by(OutboxEvent.next_retry_at, OutboxEvent.id).limit(BATCH_SIZE).with_for_update(skip_locked=True)
    async with session.begin():
        events = list(await session.scalars(query))
        for event in events:
            event.status = "running"
            event.retry_count += 1
            event.lease_until = now + timedelta(minutes=2)
        return [(event.id, event.retry_count) for event in events]


async def materialize(session: AsyncSession, events: list[OutboxEvent]) -> None:
    """批量读取原始报告并生成项目，重复投递不产生重复行。"""
    ids = {e.aggregate_id for e in events if e.event_type == Inspection.__tablename__}
    if any(e.event_type not in (Snapshot.__tablename__, Inspection.__tablename__) for e in events):
        raise ValueError("未知任务类型")
    if not ids:
        # 快照的部件变化按查询时的相邻有效读数计算，无需异步改写历史。
        return
    reports = await session.execute(select(Inspection.id, Inspection.report).where(Inspection.id.in_(ids)))
    items = []
    for row in reports:
        ids.remove(row.id)
        items.extend({"inspection_id": row.id, **item} for item in item_rows(row.report["report"]))
    if ids:
        raise ValueError("找不到质检记录")
    if items:
        await session.execute(insert(InspectionItem.__table__).on_conflict_do_nothing(), items)


async def process(session: AsyncSession, claimed: list[tuple[int, int]]) -> int:
    """校验领取代次，失败批次回滚后逐项隔离，避免单个异常拖住其他事件。"""
    if not claimed:
        return 0
    attempts = dict(claimed)
    query = select(OutboxEvent).where(OutboxEvent.id.in_(attempts), OutboxEvent.status == "running")
    async with session.begin():
        locked = await session.scalars(query.order_by(OutboxEvent.id).with_for_update())
        events = [e for e in locked if e.retry_count == attempts[e.id]]
        if not events:
            return 0
        now = datetime.now(UTC)
        try:
            async with session.begin_nested():
                await materialize(session, events)
        except Exception as error:
            if len(events) > 1:
                # 回滚整个领取批次的写入后，在独立事务内二分定位异常。
                raise
            event = events[0]
            event.last_error = type(error).__name__
            event.lease_until = None
            event.status = "failed" if event.retry_count >= MAX_ATTEMPTS else "pending"
            event.next_retry_at = now + timedelta(seconds=min(3600, 2 ** event.retry_count))
            logger.warning("后台事件处理失败 id=%s status=%s attempt=%s error=%s",
                           event.id, event.status, event.retry_count, event.last_error)
            return 0
        for event in events:
            event.status = "done"
            event.processed_at = now
            event.lease_until = event.last_error = None
        return len(events)


async def drain(session: AsyncSession) -> int:
    """消费一个批次，对失败的批次拆分重试并保留失败摘要。"""
    groups = [await claim(session)]
    completed = 0
    while groups:
        group = groups.pop()
        try:
            completed += await process(session, group)
        except Exception:
            if len(group) < 2:
                raise
            middle = len(group) // 2
            groups.extend([group[:middle], group[middle:]])
    return completed


async def cleanup(session: AsyncSession) -> int:
    """每轮最多清理一千条完成超过三十天的事件，保留业务历史和失败记录。"""
    cutoff = datetime.now(UTC) - timedelta(days=30)
    ids = select(OutboxEvent.id).where(
        OutboxEvent.status == "done", OutboxEvent.processed_at < cutoff
    ).limit(1000)
    async with session.begin():
        result = await session.execute(delete(OutboxEvent).where(OutboxEvent.id.in_(ids)))
        return result.rowcount
