"""从 ERP 增量拉取批次详情与追溯生命周期，保留原始 create_date 并幂等写入本地库。"""

from datetime import UTC, datetime, timedelta, timezone
import hashlib
import json
import logging
from typing import Any, Optional
from uuid import NAMESPACE_URL, UUID, uuid4, uuid5

import httpx
from redis.asyncio import Redis
from redis.exceptions import RedisError
from sqlalchemy import delete, select, text, tuple_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import ServiceSettings
from app.models import Device, Identifier, Snapshot
from app.models.device_identifier import Identity
from app.services.device_attribute import extract_attributes, merge_attributes
from app.services.device_identity import compatible, find_identifiers
from app.services.erp_auth import (
    ErpAuthError,
    clear_cached_erp_token,
    get_cached_erp_token,
    is_erp_unauthorized_response,
)

ERP_TRACE_SOURCE = "erp_trace"
ERP_TRACE_CURSOR_KEY = "smart:erp:lot_traces:cursor"
ERP_TRACE_LOCK_KEY = "smart:erp:lot_traces:lock"
ERP_TRACE_ENABLED_KEY = "smart:erp:lot_traces:enabled"
ERP_TRACE_LAST_STATUS_KEY = "smart:erp:lot_traces:last_status"
ERP_TRACE_LOCK_TTL_SECONDS = 300
SHANGHAI_TZ = timezone(timedelta(hours=8))

logger = logging.getLogger(__name__)


def parse_erp_datetime(raw: Optional[str]) -> Optional[datetime]:
    """将 ERP 返回的时间字符串解析为带 UTC 时区的 datetime。

    兼容 ISO 8601（带 Z 或时区偏移）以及无时区的北京时间格式（YYYY-MM-DD HH:MM:SS）。

    :param raw: 原始时间字符串
    :return: UTC aware datetime，解析失败或为空时返回 None
    """
    if not raw or not isinstance(raw, str):
        return None
    normalized = raw.strip()
    if not normalized:
        return None
    if normalized.endswith(("Z", "z")):
        normalized = f"{normalized[:-1]}+00:00"
    try:
        parsed = datetime.fromisoformat(normalized)
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=SHANGHAI_TZ)
    return parsed.astimezone(UTC)


def _trace_event_uuid(lot_id: int, trace: dict[str, Any]) -> UUID:
    """为单条 ERP 追溯节点生成稳定的幂等 event_id。

    :param lot_id: ERP 批次 ID
    :param trace: 单条追溯节点字典
    :return: 确定性 UUID5
    """
    trace_source = str(trace.get("source") or "stock_move_line")
    if trace_source == "activation_qc":
        external_key = f"sp:{trace.get('supplier_product_id') or lot_id}"
    else:
        external_key = f"sml:{trace.get('id')}"
    return uuid5(NAMESPACE_URL, f"erp_trace:{lot_id}:{trace_source}:{external_key}")


def _build_identity_and_attrs(item: dict[str, Any]) -> tuple[Optional[Identity], dict[str, Any]]:
    """从 ERP 批次记录与 device_info 中提取本地 Identity 及标准化属性字典。

    :param item: ERP 返回的单个批次字典
    :return: ``(Identity 或 None, 标准化属性字典)``
    """
    device_info = item.get("device_info")
    info = device_info if isinstance(device_info, dict) else {}

    header: dict[str, str] = {}
    for field_name, raw_value in (
        ("imei", info.get("imei") or item.get("imei")),
        ("imei2", info.get("imei2")),
        ("serial_number", info.get("serial_number")),
        ("udid", info.get("udid")),
        ("manufacturer", info.get("manufacturer")),
        ("device_class", info.get("device_class")),
    ):
        if isinstance(raw_value, str) and raw_value.strip():
            header[field_name] = raw_value.strip()

    try:
        identity = Identity.model_validate(header)
    except Exception:
        logger.warning(
            "跳过无法解析身份的 ERP 批次 lot_id=%s imei=%s",
            item.get("lot_id"),
            item.get("imei"),
        )
        return None, {}

    raw_info: dict[str, Any] = {}
    mapping = (
        ("product_type", "ProductType"),
        ("hardware_model", "HardwareModel"),
        ("model_number", "ModelNumber"),
        ("version_model", "RegionInfo"),
        ("regulatory_model", "RegulatoryModelNumber"),
        ("enclosure_color_code", "DeviceEnclosureColor"),
        ("device_color_code", "DeviceColor"),
        ("product_version", "ProductVersion"),
        ("build_version", "BuildVersion"),
        ("activation_state", "ActivationState"),
        ("mlb_serial_number", "MLBSerialNumber"),
        ("battery_serial_number", "BatterySerial"),
        ("front_camera_serial_number", "FrontCameraModuleSerialNumString"),
        ("back_camera_serial_number", "BackCameraModuleSerialNumString"),
        ("battery_capacity", "BatteryCapacity"),
        ("cycle_count", "CycleCount"),
        ("total_disk_capacity", "TotalDiskCapacity"),
    )
    for src_key, dst_key in mapping:
        val = info.get(src_key)
        if val not in (None, ""):
            raw_info[dst_key] = val

    for sec_key, sec_name in (("oem_status", "OEM"), ("mdm_status", "MDM"), ("icloud_status", "iCloud")):
        sec_val = info.get(sec_key)
        if isinstance(sec_val, str) and sec_val.strip():
            raw_info[sec_name] = {"Status": sec_val.strip()}

    try:
        attrs = extract_attributes(raw_info, [raw_info])
    except ValueError:
        attrs = {}
    return identity, attrs


def _resolve_lot_timestamps(item: dict[str, Any]) -> tuple[datetime, datetime, datetime]:
    """解析批次的原始创建时间、设备详情采集时间及最晚活跃时间。

    :param item: ERP 返回的单个批次字典
    :return: ``(lot_created_at, device_info_at, latest_seen_at)``
    """
    now = datetime.now(UTC)
    lot_dt = parse_erp_datetime(item.get("create_date"))
    device_info = item.get("device_info") if isinstance(item.get("device_info"), dict) else {}
    sp_dt = parse_erp_datetime(device_info.get("create_date"))

    trace_dts: list[datetime] = []
    for trace in item.get("traces") or []:
        dt = (
            parse_erp_datetime(trace.get("date"))
            or parse_erp_datetime(trace.get("date_done"))
            or parse_erp_datetime(trace.get("create_date"))
        )
        if dt is not None:
            trace_dts.append(dt)

    candidates = [dt for dt in (lot_dt, sp_dt, *trace_dts) if dt is not None]
    created_at = min(candidates) if candidates else now
    device_info_at = sp_dt or lot_dt or created_at
    latest_seen_at = max(candidates) if candidates else created_at
    return created_at, device_info_at, latest_seen_at


def _fill_fallback_device_fields(device: Device, item: dict[str, Any]) -> None:
    """在本地商品字典未命中时，用 ERP 提供的可读字段补齐空缺值（不覆盖已有值）。

    :param device: 本地 Device ORM 实例
    :param item: ERP 返回的单个批次字典
    """
    device_info = item.get("device_info") if isinstance(item.get("device_info"), dict) else {}
    fallbacks = (
        ("product_name", item.get("product_name")),
        ("erp_product_id", item.get("product_id")),
        ("sku", item.get("default_code")),
        ("marketing_name", device_info.get("product_model")),
        ("storage_label", device_info.get("capacity")),
        ("color", device_info.get("color")),
        ("latest_grade", device_info.get("report_grade")),
    )
    for field_name, value in fallbacks:
        if value not in (None, "", False) and not getattr(device, field_name):
            setattr(device, field_name, value)


async def _lock_identity_keys(session: AsyncSession, keys: set[tuple[str, str, str]]) -> None:
    """按固定顺序加 PostgreSQL 事务级咨询锁，与实时上报共用同一锁键防止 IMEI 并发重复建档。

    :param session: 异步数据库会话
    :param keys: 设备标识键集合
    """
    if not keys:
        return
    lock_keys = [str(key) for key in keys]
    await session.execute(
        text(
            """
            SELECT pg_advisory_xact_lock(lock_id)
            FROM (
                SELECT DISTINCT hashtextextended(k, 0) AS lock_id
                FROM unnest(CAST(:keys AS text[])) AS k
                ORDER BY lock_id
            ) AS ordered
            """
        ),
        {"keys": lock_keys},
    )


async def ingest_erp_lot_batch(
    session: AsyncSession,
    items: list[dict[str, Any]],
    catalog: Optional[dict[str, Any]] = None,
) -> dict[str, int]:
    """将一页 ERP 批次与追溯数据幂等合并写入本地 devices / device_snapshots 表。

    关键约束：
    - 显式保留 ERP 原始 create_date（不让数据库用当前时间覆盖），已有记录取最早时间；
    - 新建自 ERP 的设备在 field_sources 中标记 ``_origin = "erp_backfill"``，不覆盖已有软件采集来源；
    - 已有设备字段由 merge_attributes 按采集时间戳合并，ERP 旧值不会覆盖新软件采集的新值；
    - 追溯节点按 ``(source='erp_trace', event_id)`` 幂等 upsert，维修项更正等变更可自动覆盖更新。

    :param session: 异步数据库会话
    :param items: ERP /api/v1/stock/lot/traces 返回的 items 列表
    :param catalog: 可选本地商品映射字典
    :return: 统计信息字典（devices_created、devices_updated、traces_created、traces_updated、skipped）
    """
    stats = {
        "devices_created": 0,
        "devices_updated": 0,
        "traces_created": 0,
        "traces_updated": 0,
        "traces_deleted": 0,
        "skipped": 0,
    }
    if not items:
        return stats

    effective_catalog = catalog or {"version": "erp_sync", "models": {}}

    parsed_entries: list[tuple[dict[str, Any], Identity, dict[str, Any]]] = []
    all_identity_keys: set[tuple[str, str, str]] = set()
    all_trace_keys: list[tuple[str, UUID]] = []

    for item in items:
        identity, attrs = _build_identity_and_attrs(item)
        if identity is None:
            stats["skipped"] += 1
            continue
        parsed_entries.append((item, identity, attrs))
        all_identity_keys.update(identity.keys())
        lot_id = int(item["lot_id"])
        for trace in item.get("traces") or []:
            all_trace_keys.append((ERP_TRACE_SOURCE, _trace_event_uuid(lot_id, trace)))

    if not parsed_entries:
        return stats

    await _lock_identity_keys(session, all_identity_keys)
    existing_identifiers = await find_identifiers(session, all_identity_keys)
    identifier_map = {
        (row.namespace, row.identifier_type, row.identifier_value): row
        for row in existing_identifiers
    }
    device_ids = {row.device_id for row in existing_identifiers}
    device_rows = (
        list(await session.scalars(select(Device).where(Device.id.in_(device_ids))))
        if device_ids
        else []
    )
    devices_by_id = {row.id: row for row in device_rows}
    owners = {
        key: devices_by_id[row.device_id]
        for key, row in identifier_map.items()
        if row.device_id in devices_by_id
    }

    existing_snapshots: dict[tuple[str, UUID], Snapshot] = {}
    existing_erp_snaps_by_device: dict[int, list[Snapshot]] = {}
    if device_ids:
        # 一次性加载本页已有设备下的全部 erp_trace 快照，同时服务于幂等 upsert 与失效节点差集清理
        snap_rows = list(
            await session.scalars(
                select(Snapshot).where(
                    Snapshot.source == ERP_TRACE_SOURCE,
                    Snapshot.device_id.in_(device_ids),
                )
            )
        )
        for row in snap_rows:
            existing_snapshots[(row.source, row.event_id)] = row
            existing_erp_snaps_by_device.setdefault(row.device_id, []).append(row)

    if all_trace_keys:
        missing_trace_keys = [
            key for key in dict.fromkeys(all_trace_keys) if key not in existing_snapshots
        ]
        if missing_trace_keys:
            extra_rows = await session.scalars(
                select(Snapshot).where(tuple_(Snapshot.source, Snapshot.event_id).in_(missing_trace_keys))
            )
            for row in extra_rows:
                existing_snapshots[(row.source, row.event_id)] = row

    touched_devices: dict[UUID, Device] = {}
    new_identifiers: list[tuple[tuple[str, str, str], Identifier, Device]] = []
    pending_snapshots: list[tuple[Snapshot, Device]] = []
    incoming_event_ids_by_device_uuid: dict[UUID, set[UUID]] = {}

    for item, identity, attrs in parsed_entries:
        lot_id = int(item["lot_id"])
        created_at, device_info_at, latest_seen_at = _resolve_lot_timestamps(item)

        matches = {
            owner.uuid: owner
            for key in identity.keys()
            if (owner := owners.get(key)) is not None
        }
        if len(matches) > 1:
            logger.warning("ERP 批次身份命中多台本地设备，已跳过 lot_id=%s imei=%s", lot_id, item.get("imei"))
            stats["skipped"] += 1
            continue

        device = next(iter(matches.values()), None)
        if device is not None and not compatible(device, identity):
            logger.warning("ERP 批次身份与已有设备冲突，已跳过 lot_id=%s imei=%s", lot_id, item.get("imei"))
            stats["skipped"] += 1
            continue

        if device is None:
            # 显式传入 ERP 原始创建时间，避免数据库用当前入库时间覆盖
            device = Device(
                uuid=uuid4(),
                revision=0,
                field_sources={"_origin": "erp_backfill"},
                first_seen_at=created_at,
                last_seen_at=latest_seen_at,
                created_at=created_at,
            )
            stats["devices_created"] += 1
        else:
            device.first_seen_at = min(device.first_seen_at, created_at)
            device.last_seen_at = max(device.last_seen_at, latest_seen_at)
            if device.created_at is None or created_at < device.created_at:
                device.created_at = created_at
            stats["devices_updated"] += 1

        # 补齐基础标识，不篡改已有主副卡顺序
        for key in ("manufacturer", "device_class", "serial_number", "udid"):
            if not getattr(device, key) and getattr(identity, key):
                setattr(device, key, getattr(identity, key))
        for key in ("imei", "imei2"):
            number = getattr(identity, key)
            if number and number not in (device.imei, device.imei2):
                slot = key
                if getattr(device, slot):
                    slot = "imei2" if key == "imei" else "imei"
                setattr(device, slot, number)

        for key in identity.keys():
            if key not in identifier_map:
                ident = Identifier(
                    namespace=key[0],
                    identifier_type=key[1],
                    identifier_value=key[2],
                    first_seen_at=created_at,
                    last_seen_at=latest_seen_at,
                )
                identifier_map[key] = ident
                new_identifiers.append((key, ident, device))
            else:
                ident = identifier_map[key]
                ident.first_seen_at = min(ident.first_seen_at, created_at)
                ident.last_seen_at = max(ident.last_seen_at, latest_seen_at)
            owners[key] = device

        if attrs:
            merge_attributes(device, attrs, device_info_at, f"erp_lot:{lot_id}", effective_catalog)
        _fill_fallback_device_fields(device, item)
        device.revision += 1
        touched_devices[device.uuid] = device
        device_incoming_events = incoming_event_ids_by_device_uuid.setdefault(device.uuid, set())

        for trace in item.get("traces") or []:
            event_id = _trace_event_uuid(lot_id, trace)
            device_incoming_events.add(event_id)
            trace_key = (ERP_TRACE_SOURCE, event_id)
            trace_dt = (
                parse_erp_datetime(trace.get("date"))
                or parse_erp_datetime(trace.get("date_done"))
                or parse_erp_datetime(trace.get("create_date"))
                or created_at
            )
            trace_created_dt = parse_erp_datetime(trace.get("create_date")) or trace_dt
            trace_payload = {
                **trace,
                "erp_lot_id": lot_id,
                "erp_lot_create_date": item.get("create_date") or "",
                "erp_lot_write_date": item.get("write_date") or "",
            }
            digest = hashlib.sha256(
                json.dumps(trace_payload, ensure_ascii=False, sort_keys=True).encode("utf-8")
            ).hexdigest()

            existing_snap = existing_snapshots.get(trace_key)
            if existing_snap is not None:
                if existing_snap.payload_hash != digest:
                    existing_snap.payload = trace_payload
                    existing_snap.payload_hash = digest
                    existing_snap.captured_at = trace_dt
                    stats["traces_updated"] += 1
                continue

            event_type = (
                "erp_activation_qc"
                if trace.get("operation_type") == "activation_qc"
                else "erp_trace"
            )
            snapshot = Snapshot(
                uuid=uuid4(),
                source=ERP_TRACE_SOURCE,
                event_id=event_id,
                event_type=event_type,
                schema_version=1,
                captured_at=trace_dt,
                received_at=trace_created_dt,
                payload_hash=digest,
                payload=trace_payload,
                mapped_attributes={},
            )
            existing_snapshots[trace_key] = snapshot
            pending_snapshots.append((snapshot, device))
            stats["traces_created"] += 1

    session.add_all(touched_devices.values())
    await session.flush()

    for _key, ident, device in new_identifiers:
        ident.device_id = device.id
        session.add(ident)
    for snapshot, device in pending_snapshots:
        snapshot.device_id = device.id
        session.add(snapshot)

    # 单批次内差集清理：删除 ERP 侧已取消/删除的 erp_trace 快照（绝不触碰设备主档或新软件采集数据）
    stale_snapshot_ids: list[int] = []
    for device_uuid, device in touched_devices.items():
        if device.id not in existing_erp_snaps_by_device:
            continue
        incoming_ids = incoming_event_ids_by_device_uuid.get(device_uuid, set())
        for existing_snap in existing_erp_snaps_by_device[device.id]:
            if existing_snap.event_id not in incoming_ids and existing_snap.id is not None:
                stale_snapshot_ids.append(existing_snap.id)

    if stale_snapshot_ids:
        await session.execute(
            delete(Snapshot).where(Snapshot.id.in_(stale_snapshot_ids))
        )
        stats["traces_deleted"] = len(stale_snapshot_ids)

    await session.flush()

    return stats


async def _load_cursor(session: AsyncSession, cache: Optional[Redis]) -> dict[str, Any]:
    """优先从 Redis 读取同步游标，缺失时尝试从数据库恢复最大同步位点。

    :param session: 异步数据库会话
    :param cache: Redis 客户端或 None
    :return: ``{"updated_after": str | None, "after_id": int | None}``
    """
    if cache is not None:
        try:
            raw = await cache.get(ERP_TRACE_CURSOR_KEY)
            if raw:
                data = json.loads(raw)
                if isinstance(data, dict):
                    return {
                        "updated_after": data.get("updated_after"),
                        "after_id": data.get("after_id"),
                    }
        except (RedisError, ValueError):
            pass

    # Redis 丢失或首次启动时，从已落库的 erp_trace 快照尝试恢复最大 lot_id
    # 只读查询结束后立即 rollback 释放隐式事务，避免后续 async with session.begin() 报 InvalidRequestError
    row = (
        await session.execute(
            text(
                "SELECT payload->>'erp_lot_write_date' AS wd, "
                "       (payload->>'erp_lot_id')::bigint AS lot_id "
                "FROM device_snapshots "
                "WHERE source = :src AND payload ? 'erp_lot_id' "
                "ORDER BY payload->>'erp_lot_write_date' DESC NULLS LAST, "
                "         (payload->>'erp_lot_id')::bigint DESC "
                "LIMIT 1"
            ),
            {"src": ERP_TRACE_SOURCE},
        )
    ).first()
    if session.in_transaction():
        await session.rollback()
    if row and row.lot_id is not None:
        return {"updated_after": row.wd or None, "after_id": int(row.lot_id)}
    return {"updated_after": None, "after_id": None}


async def _save_cursor(cache: Optional[Redis], cursor: dict[str, Any]) -> None:
    """将最新同步游标写入 Redis。

    :param cache: Redis 客户端或 None
    :param cursor: 游标字典
    """
    if cache is None:
        return
    try:
        await cache.set(ERP_TRACE_CURSOR_KEY, json.dumps(cursor, ensure_ascii=False))
    except RedisError:
        logger.warning("写入 ERP 追溯同步游标到 Redis 失败", exc_info=True)


async def is_erp_trace_sync_enabled(settings: ServiceSettings, cache: Optional[Redis]) -> bool:
    """读取页面动态开关状态，Redis 未设置时回退到配置默认值。

    :param settings: 服务配置
    :param cache: Redis 客户端或 None
    :return: 是否开启自动同步
    """
    if cache is not None:
        try:
            raw = await cache.get(ERP_TRACE_ENABLED_KEY)
            if raw is not None:
                return str(raw).strip().lower() in ("1", "true", "yes", "on")
        except RedisError:
            pass
    return bool(settings.ERP_TRACE_PULL_ENABLED)


async def set_erp_trace_sync_enabled(cache: Optional[Redis], enabled: bool) -> bool:
    """将页面切换的自动同步开关状态写入 Redis。

    :param cache: Redis 客户端
    :param enabled: 是否启用自动同步
    :return: 写入后的开关状态
    :raises RuntimeError: Redis 未配置或不可用时抛出
    """
    if cache is None:
        raise RuntimeError("Redis 不可用，无法保存同步开关状态")
    try:
        await cache.set(ERP_TRACE_ENABLED_KEY, "1" if enabled else "0")
    except RedisError as exc:
        raise RuntimeError(f"保存同步开关状态失败: {exc}") from exc
    return enabled


async def _save_last_status(cache: Optional[Redis], status_data: dict[str, Any]) -> None:
    """记录最近一次同步任务执行摘要，供控制台页面展示。

    :param cache: Redis 客户端或 None
    :param status_data: 摘要字典
    """
    if cache is None:
        return
    try:
        await cache.set(ERP_TRACE_LAST_STATUS_KEY, json.dumps(status_data, ensure_ascii=False))
    except RedisError:
        pass


async def get_erp_trace_sync_status(
    session: AsyncSession,
    settings: ServiceSettings,
    cache: Optional[Redis],
) -> dict[str, Any]:
    """查询 ERP 追溯同步开关、运行态、当前游标与最近一次执行摘要。

    :param session: 异步数据库会话
    :param settings: 服务配置
    :param cache: Redis 客户端或 None
    :return: 状态响应字典
    """
    enabled = await is_erp_trace_sync_enabled(settings, cache)
    running = False
    last_run = None
    if cache is not None:
        try:
            running = bool(await cache.exists(ERP_TRACE_LOCK_KEY))
            raw_last = await cache.get(ERP_TRACE_LAST_STATUS_KEY)
            if raw_last:
                last_run = json.loads(raw_last)
        except (RedisError, ValueError):
            pass
    cursor = await _load_cursor(session, cache)
    return {
        "configured": settings.erp_sync_enabled,
        "enabled": enabled,
        "running": running,
        "cursor": cursor,
        "last_run": last_run,
    }


async def _fetch_erp_traces_page(
    client: httpx.AsyncClient,
    settings: ServiceSettings,
    params: dict[str, Any],
    cache: Optional[Redis],
) -> dict[str, Any]:
    """携带 ERP JWT 请求一页 /api/v1/stock/lot/traces，遇 401 自动刷新 Token 重试。

    :param client: httpx 异步客户端
    :param settings: 服务配置
    :param params: 查询参数字典
    :param cache: Redis 缓存客户端
    :return: 接口响应中的 data 字典
    :raises RuntimeError: 请求失败或响应异常时抛出
    """
    token = await get_cached_erp_token(
        settings.ERP_BASE_URL,
        settings.ERP_USERNAME,
        settings.ERP_PASSWORD,
        client,
        cache=cache,
    )
    query = {k: v for k, v in params.items() if v is not None and str(v).strip() != ""}
    for attempt in range(2):
        response = await client.get(
            settings.erp_traces_url,
            params=query,
            headers={"Authorization": f"Bearer {token}", "Accept": "application/json"},
        )
        if attempt == 0 and is_erp_unauthorized_response(response.status_code, response.text):
            await clear_cached_erp_token(cache)
            token = await get_cached_erp_token(
                settings.ERP_BASE_URL,
                settings.ERP_USERNAME,
                settings.ERP_PASSWORD,
                client,
                cache=cache,
                force_refresh=True,
            )
            continue
        if response.status_code != 200:
            raise RuntimeError(f"ERP 追溯接口返回 HTTP {response.status_code}: {response.text[:300]}")
        body = response.json()
        if not isinstance(body, dict) or body.get("code") != 200:
            raise RuntimeError(f"ERP 追溯接口业务异常: {body}")
        return body.get("data") or {}
    raise RuntimeError("ERP 追溯接口认证重试后仍失败")


async def pull_erp_lot_traces(
    session: AsyncSession,
    settings: ServiceSettings,
    *,
    cache: Optional[Redis] = None,
    http_client: Optional[httpx.AsyncClient] = None,
    catalog: Optional[dict[str, Any]] = None,
    force: bool = False,
) -> dict[str, Any]:
    """按 (write_date, id) 复合游标从 ERP 批量拉取并幂等入库。

    :param session: 异步数据库会话
    :param settings: 服务配置
    :param cache: 可选 Redis 客户端（用于 Token 缓存、分布式锁与游标持久化）
    :param http_client: 可选外部注入的 httpx.AsyncClient（便于单测）
    :param catalog: 可选商品字典
    :param force: 是否忽略自动开关强制执行一次（用于页面手动触发）
    :return: 本轮同步汇总字典
    """
    if not settings.erp_sync_enabled:
        return {"skipped": True, "reason": "erp_not_configured"}
    if not force and not await is_erp_trace_sync_enabled(settings, cache):
        return {"skipped": True, "reason": "disabled"}

    lock_token = str(uuid4())
    lock_acquired = False
    if cache is not None:
        try:
            lock_acquired = bool(
                await cache.set(
                    ERP_TRACE_LOCK_KEY,
                    lock_token,
                    nx=True,
                    ex=ERP_TRACE_LOCK_TTL_SECONDS,
                )
            )
            if not lock_acquired:
                return {"skipped": True, "reason": "locked"}
        except RedisError:
            lock_acquired = False

    summary: dict[str, Any] = {
        "pages": 0,
        "devices_created": 0,
        "devices_updated": 0,
        "traces_created": 0,
        "traces_updated": 0,
        "traces_deleted": 0,
        "skipped": 0,
    }

    owns_client = http_client is None
    client = http_client or httpx.AsyncClient(
        timeout=settings.ERP_SYNC_TIMEOUT_SECONDS,
        trust_env=False,
    )
    try:
        cursor = await _load_cursor(session, cache)
        for _ in range(settings.ERP_TRACE_PULL_MAX_PAGES):
            params = {
                "limit": settings.ERP_TRACE_PULL_LIMIT,
                "order": "write_date asc",
                "updated_after": cursor.get("updated_after"),
                "after_id": cursor.get("after_id"),
            }
            data = await _fetch_erp_traces_page(client, settings, params, cache)
            items = data.get("items") or []
            pagination = data.get("pagination") or {}
            if not items:
                break

            if session.in_transaction():
                await session.rollback()
            async with session.begin():
                page_stats = await ingest_erp_lot_batch(session, items, catalog=catalog)

            summary["pages"] += 1
            for key in (
                "devices_created",
                "devices_updated",
                "traces_created",
                "traces_updated",
                "traces_deleted",
                "skipped",
            ):
                summary[key] += page_stats[key]

            next_updated_after = pagination.get("next_updated_after")
            next_after_id = pagination.get("next_after_id")
            if next_updated_after or next_after_id is not None:
                cursor = {
                    "updated_after": next_updated_after or cursor.get("updated_after"),
                    "after_id": next_after_id,
                }
                await _save_cursor(cache, cursor)

            if not pagination.get("has_more"):
                break

        summary["cursor"] = cursor
        summary["finished_at"] = datetime.now(UTC).isoformat()
        await _save_last_status(cache, summary)
        return summary
    except Exception as exc:
        if session.in_transaction():
            await session.rollback()
        logger.exception("ERP 追溯拉取任务失败: %s", exc)
        summary["error"] = f"{type(exc).__name__}: {exc}"[:300]
        summary["finished_at"] = datetime.now(UTC).isoformat()
        await _save_last_status(cache, summary)
        return summary
    finally:
        if owns_client:
            await client.aclose()
        if lock_acquired and cache is not None:
            try:
                current = await cache.get(ERP_TRACE_LOCK_KEY)
                if current == lock_token:
                    await cache.delete(ERP_TRACE_LOCK_KEY)
            except RedisError:
                pass
