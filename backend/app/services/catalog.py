"""ERP 设备型号、容量产品与颜色映射同步及本地数据库索引加载。"""

from datetime import UTC, datetime
import hashlib
import json
import logging
from math import ceil
import time
from typing import Any, Optional

import httpx
from redis.asyncio import Redis
from redis.exceptions import RedisError
from sqlalchemy import delete, func, insert, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import ServiceSettings
from app.models.device import Catalog
from app.models.device_catalog import (
    DeviceColorMapping,
    DeviceModelMapping,
    DeviceProductMapping,
)

CATALOG_VERSION_KEY = "smart:erp:catalog:version"
CATALOG_LAST_SYNC_KEY = "smart:erp:catalog:last_sync"
CATALOG_REFRESH_CHECK_INTERVAL_SECONDS = 30.0

logger = logging.getLogger(__name__)


def format_storage_label(storage: Optional[str]) -> Optional[str]:
    """将原始字节数字符串格式化为可读容量标签（如 128 GB、1 TB）。"""
    if not storage:
        return None
    raw = str(storage).strip()
    if not raw.isdecimal():
        return None
    num = int(raw)
    if num <= 0:
        return None
    gb = round(num / 1_000_000_000)
    if gb >= 1000 and gb % 1000 == 0:
        return f"{gb // 1000} TB"
    if gb >= 1024 and gb % 1024 == 0:
        return f"{gb // 1024} TB"
    if gb >= 1000:
        return f"{round(gb / 1000, 1):g} TB"
    return f"{gb} GB" if gb > 0 else None


def _clean_text(value: Any) -> Optional[str]:
    if value is None or value is False:
        return None
    cleaned = str(value).strip()
    return cleaned or None


def _verify_erp_payload(data: dict) -> dict:
    """解包 ERP 响应并校验 schema_version 与 SHA-256 摘要。"""
    if data.get("state") == "success":
        data = data["data"]
    if data.get("schema_version") != 1:
        raise ValueError("不支持的商品字典版本")
    payload = {key: data[key] for key in ("schema_version", "models", "products", "colors")}
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    if hashlib.sha256(raw.encode()).hexdigest() != data.get("version"):
        raise ValueError("商品字典摘要不匹配")
    return data


def load_catalog(data: dict) -> dict:
    """兼容本地配置及 ERP 的版本化导出，校验内容摘要与映射冲突。"""
    if data.get("state") == "success":
        data = data["data"]
    if isinstance(data.get("models"), dict):
        return Catalog.model_validate(data).model_dump()
    data = _verify_erp_payload(data)
    models: dict[str, dict[str, Any]] = {}
    for row in data["models"]:
        model = models.setdefault(row["device_sku"], {"colors": {}, "storage": {}})
        if name := row.get("marketing_name"):
            if model.setdefault("marketing_name", name) != name:
                raise ValueError("机型名称冲突")
    for row in data["products"]:
        capacity = str(row["storage"]).strip()
        if not capacity.isdecimal():
            raise ValueError("容量必须为原始字节数")
        product = {k: row.get(k) for k in ("sku", "default_code", "product_name", "storage_label")}
        if not product.get("storage_label"):
            product["storage_label"] = format_storage_label(capacity)
        if models[row["device_sku"]]["storage"].setdefault(capacity, product) != product:
            raise ValueError("容量映射冲突")
    for row in data["colors"]:
        code = row["color_code"].strip().casefold()
        if models[row["device_sku"]]["colors"].setdefault(code, row["color"]) != row["color"]:
            raise ValueError("颜色映射冲突")
    return Catalog(version=data["version"], models=models).model_dump()


def parse_erp_catalog_rows(
    data: dict,
) -> tuple[str, list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]], list[str]]:
    """解析 ERP /api/v1/oms/device/mappings 响应为三张映射表行数据（对单条脏数据容错）。"""
    payload = _verify_erp_payload(data)
    version = str(payload["version"])
    warnings: list[str] = []

    models_by_sku: dict[str, dict[str, Any]] = {}
    for row in payload.get("models") or []:
        sku = _clean_text(row.get("device_sku"))
        if not sku:
            continue
        marketing_name = _clean_text(row.get("marketing_name"))
        display_name = _clean_text(row.get("display_name"))
        series = _clean_text(row.get("series"))
        existing = models_by_sku.get(sku)
        if existing is None:
            models_by_sku[sku] = {
                "device_sku": sku,
                "marketing_name": marketing_name,
                "display_name": display_name,
                "series": series,
            }
        else:
            if marketing_name and existing["marketing_name"] and existing["marketing_name"] != marketing_name:
                warnings.append(
                    f"机型 {sku} 存在多个 marketing_name（保留 {existing['marketing_name']}，忽略 {marketing_name}）"
                )
            elif marketing_name and not existing["marketing_name"]:
                existing["marketing_name"] = marketing_name
            if display_name and not existing["display_name"]:
                existing["display_name"] = display_name
            if series and not existing["series"]:
                existing["series"] = series

    products_by_key: dict[tuple[str, str], dict[str, Any]] = {}
    for row in payload.get("products") or []:
        device_sku = _clean_text(row.get("device_sku"))
        storage = _clean_text(row.get("storage"))
        if not device_sku or not storage:
            continue
        if not storage.isdecimal():
            warnings.append(f"跳过非纯数字容量映射 device_sku={device_sku} storage={storage}")
            continue
        models_by_sku.setdefault(
            device_sku,
            {"device_sku": device_sku, "marketing_name": None, "display_name": None, "series": None},
        )
        key = (device_sku, storage)
        entry = {
            "device_sku": device_sku,
            "storage": storage,
            "storage_label": _clean_text(row.get("storage_label")) or format_storage_label(storage),
            "sku": _clean_text(row.get("sku")),
            "default_code": _clean_text(row.get("default_code")),
            "product_name": _clean_text(row.get("product_name")),
        }
        if key in products_by_key and products_by_key[key] != entry:
            warnings.append(f"容量映射重复 device_sku={device_sku} storage={storage}，保留首条")
            continue
        products_by_key[key] = entry

    colors_by_key: dict[tuple[str, str], dict[str, Any]] = {}
    for row in payload.get("colors") or []:
        device_sku = _clean_text(row.get("device_sku"))
        raw_code = _clean_text(row.get("color_code"))
        color = _clean_text(row.get("color"))
        if not device_sku or not raw_code or not color:
            continue
        code = raw_code.casefold()
        models_by_sku.setdefault(
            device_sku,
            {"device_sku": device_sku, "marketing_name": None, "display_name": None, "series": None},
        )
        key = (device_sku, code)
        if key in colors_by_key and colors_by_key[key]["color"] != color:
            warnings.append(f"颜色映射重复 device_sku={device_sku} color_code={code}，保留首条")
            continue
        colors_by_key[key] = {
            "device_sku": device_sku,
            "color_code": code,
            "color": color,
        }

    return (
        version,
        list(models_by_sku.values()),
        list(products_by_key.values()),
        list(colors_by_key.values()),
        warnings,
    )


def build_catalog_dict(
    model_rows: list[dict[str, Any]],
    product_rows: list[dict[str, Any]],
    color_rows: list[dict[str, Any]],
    version: str = "db",
) -> dict[str, Any]:
    """将三张映射表的行数据组装为 map_product 使用的内存索引结构。"""
    models: dict[str, dict[str, Any]] = {}
    for row in model_rows:
        sku = row["device_sku"]
        models[sku] = {
            "marketing_name": row.get("marketing_name"),
            "storage": {},
            "colors": {},
        }
    for row in product_rows:
        sku = row["device_sku"]
        model = models.setdefault(sku, {"marketing_name": None, "storage": {}, "colors": {}})
        model["storage"][row["storage"]] = {
            "sku": row.get("sku"),
            "default_code": row.get("default_code"),
            "product_name": row.get("product_name"),
            "product_id": None,
            "storage_label": row.get("storage_label") or format_storage_label(row["storage"]),
        }
    for row in color_rows:
        sku = row["device_sku"]
        model = models.setdefault(sku, {"marketing_name": None, "storage": {}, "colors": {}})
        model["colors"][row["color_code"]] = row["color"]
    return {"version": version, "models": models}


async def load_catalog_from_db(session: AsyncSession, version: str = "db") -> dict[str, Any]:
    """从本地 PostgreSQL 映射表加载当前生效的型号/容量/颜色索引。"""
    model_rows = [
        dict(row)
        for row in (
            await session.execute(
                select(
                    DeviceModelMapping.device_sku,
                    DeviceModelMapping.marketing_name,
                    DeviceModelMapping.display_name,
                    DeviceModelMapping.series,
                )
            )
        ).mappings()
    ]
    product_rows = [
        dict(row)
        for row in (
            await session.execute(
                select(
                    DeviceProductMapping.device_sku,
                    DeviceProductMapping.storage,
                    DeviceProductMapping.storage_label,
                    DeviceProductMapping.sku,
                    DeviceProductMapping.default_code,
                    DeviceProductMapping.product_name,
                )
            )
        ).mappings()
    ]
    color_rows = [
        dict(row)
        for row in (
            await session.execute(
                select(
                    DeviceColorMapping.device_sku,
                    DeviceColorMapping.color_code,
                    DeviceColorMapping.color,
                )
            )
        ).mappings()
    ]
    if session.in_transaction():
        await session.rollback()
    return build_catalog_dict(model_rows, product_rows, color_rows, version=version)


async def save_catalog_to_db(
    session: AsyncSession,
    model_rows: list[dict[str, Any]],
    product_rows: list[dict[str, Any]],
    color_rows: list[dict[str, Any]],
) -> dict[str, int]:
    """在单事务内原子刷新三张映射表（永远只保留当前一份有效映射）。"""
    now = datetime.now(UTC)
    if session.in_transaction():
        await session.rollback()
    async with session.begin():
        await session.execute(
            text("SELECT pg_advisory_xact_lock(hashtextextended('smart_device_catalog_sync', 0))")
        )
        await session.execute(delete(DeviceColorMapping))
        await session.execute(delete(DeviceProductMapping))
        await session.execute(delete(DeviceModelMapping))
        if model_rows:
            await session.execute(
                insert(DeviceModelMapping),
                [{**row, "updated_at": now} for row in model_rows],
            )
        if product_rows:
            await session.execute(
                insert(DeviceProductMapping),
                [{**row, "updated_at": now} for row in product_rows],
            )
        if color_rows:
            await session.execute(
                insert(DeviceColorMapping),
                [{**row, "updated_at": now} for row in color_rows],
            )
    return {
        "models_count": len(model_rows),
        "products_count": len(product_rows),
        "colors_count": len(color_rows),
    }


async def _db_has_catalog(session: AsyncSession) -> bool:
    row = await session.scalar(select(DeviceModelMapping.id).limit(1))
    if session.in_transaction():
        await session.rollback()
    return row is not None


async def sync_erp_catalog(
    session: AsyncSession,
    settings: ServiceSettings,
    *,
    http_client: Optional[httpx.AsyncClient] = None,
    cache: Optional[Redis] = None,
    force: bool = False,
) -> tuple[dict[str, Any], Optional[dict[str, Any]]]:
    """从 ERP 拉取公开映射快照并全量同步至本地映射表。

    :return: ``(摘要字典, 最新内存字典或 None)``
    """
    url = settings.erp_mappings_url
    if not url:
        return {"skipped": True, "reason": "erp_base_url_not_configured"}, None

    owns_client = http_client is None
    client = http_client or httpx.AsyncClient(
        timeout=settings.ERP_SYNC_TIMEOUT_SECONDS,
        trust_env=False,
    )
    try:
        response = await client.get(url, headers={"Accept": "application/json"})
        if response.status_code != 200:
            raise RuntimeError(f"ERP 映射接口返回 HTTP {response.status_code}: {response.text[:300]}")
        body = response.json()
        if not isinstance(body, dict) or body.get("state") != "success":
            raise RuntimeError(f"ERP 映射接口业务异常: {body}")

        version, model_rows, product_rows, color_rows, warnings = parse_erp_catalog_rows(body)
        if warnings:
            logger.warning("ERP 映射解析存在 %d 条告警，示例: %s", len(warnings), warnings[:3])

        cached_version: Optional[str] = None
        if cache is not None:
            try:
                cached_version = await cache.get(CATALOG_VERSION_KEY)
            except RedisError:
                cached_version = None

        db_populated = await _db_has_catalog(session)
        changed = force or (cached_version != version) or (not db_populated)
        if changed:
            counts = await save_catalog_to_db(session, model_rows, product_rows, color_rows)
        else:
            counts = {
                "models_count": len(model_rows),
                "products_count": len(product_rows),
                "colors_count": len(color_rows),
            }

        now_iso = datetime.now(UTC).isoformat()
        summary: dict[str, Any] = {
            "synced": True,
            "changed": changed,
            "version": version,
            **counts,
            "warnings_count": len(warnings),
            "synced_at": now_iso,
        }
        if cache is not None:
            try:
                await cache.set(CATALOG_VERSION_KEY, version)
                await cache.set(CATALOG_LAST_SYNC_KEY, json.dumps(summary, ensure_ascii=False))
            except RedisError:
                logger.warning("写入 ERP 映射同步状态到 Redis 失败", exc_info=True)

        catalog = build_catalog_dict(model_rows, product_rows, color_rows, version=version)
        return summary, catalog
    finally:
        if owns_client:
            await client.aclose()


async def get_active_catalog(app_state: Any, session: AsyncSession) -> dict[str, Any]:
    """获取当前进程内最新的映射字典；多进程间通过 Redis 版本号轻量按需刷新。"""
    catalog = getattr(app_state, "catalog", None) or {}
    settings = getattr(app_state, "settings", None)
    cache: Optional[Redis] = getattr(app_state, "cache", None)
    if cache is None or not getattr(settings, "erp_mappings_url", None):
        return catalog

    now = time.monotonic()
    last_checked = getattr(app_state, "catalog_checked_at", 0.0)
    if catalog and (now - last_checked) < CATALOG_REFRESH_CHECK_INTERVAL_SECONDS:
        return catalog

    app_state.catalog_checked_at = now
    try:
        remote_version = await cache.get(CATALOG_VERSION_KEY)
    except RedisError:
        return catalog

    current_version = getattr(app_state, "catalog_version", None)
    if remote_version and remote_version != current_version:
        refreshed = await load_catalog_from_db(session, version=remote_version)
        app_state.catalog = refreshed
        app_state.catalog_version = remote_version
        return refreshed
    return catalog


async def get_catalog_status(
    session: AsyncSession,
    settings: ServiceSettings,
    cache: Optional[Redis],
) -> dict[str, Any]:
    """返回本地映射表记录数、更新时间及最近同步状态。"""
    row = (
        await session.execute(
            select(
                select(func.count()).select_from(DeviceModelMapping).scalar_subquery().label("models_count"),
                select(func.count()).select_from(DeviceProductMapping).scalar_subquery().label("products_count"),
                select(func.count()).select_from(DeviceColorMapping).scalar_subquery().label("colors_count"),
                select(func.max(DeviceModelMapping.updated_at)).scalar_subquery().label("updated_at"),
            )
        )
    ).mappings().one()
    if session.in_transaction():
        await session.rollback()

    version = None
    last_sync = None
    if cache is not None:
        try:
            version = await cache.get(CATALOG_VERSION_KEY)
            raw_last = await cache.get(CATALOG_LAST_SYNC_KEY)
            if raw_last:
                last_sync = json.loads(raw_last)
        except (RedisError, ValueError):
            pass

    return {
        "configured": bool(settings.erp_mappings_url),
        "version": version,
        "models_count": int(row["models_count"] or 0),
        "products_count": int(row["products_count"] or 0),
        "colors_count": int(row["colors_count"] or 0),
        "updated_at": row["updated_at"],
        "last_sync": last_sync,
    }


async def list_catalog_items(
    session: AsyncSession,
    settings: ServiceSettings,
    cache: Optional[Redis],
    *,
    q: Optional[str] = None,
    device_type: Optional[str] = None,
    missing: Optional[str] = None,
    limit: int = 80,
    page: int = 1,
) -> dict[str, Any]:
    """按机型聚合分页返回本地映射表数据，支持关键词搜索与缺失项筛选（只读视图）。"""
    model_rows = [
        dict(row)
        for row in (
            await session.execute(
                select(
                    DeviceModelMapping.device_sku,
                    DeviceModelMapping.marketing_name,
                    DeviceModelMapping.display_name,
                    DeviceModelMapping.series,
                    DeviceModelMapping.updated_at,
                ).order_by(DeviceModelMapping.device_sku.asc())
            )
        ).mappings()
    ]
    product_rows = [
        dict(row)
        for row in (
            await session.execute(
                select(
                    DeviceProductMapping.device_sku,
                    DeviceProductMapping.storage,
                    DeviceProductMapping.storage_label,
                    DeviceProductMapping.sku,
                    DeviceProductMapping.default_code,
                    DeviceProductMapping.product_name,
                ).order_by(DeviceProductMapping.device_sku.asc(), DeviceProductMapping.storage.asc())
            )
        ).mappings()
    ]
    color_rows = [
        dict(row)
        for row in (
            await session.execute(
                select(
                    DeviceColorMapping.device_sku,
                    DeviceColorMapping.color_code,
                    DeviceColorMapping.color,
                ).order_by(DeviceColorMapping.device_sku.asc(), DeviceColorMapping.color_code.asc())
            )
        ).mappings()
    ]
    if session.in_transaction():
        await session.rollback()

    products_by_sku: dict[str, list[dict[str, Any]]] = {}
    for row in product_rows:
        products_by_sku.setdefault(row["device_sku"], []).append(
            {
                "storage": row["storage"],
                "storage_label": row["storage_label"] or format_storage_label(row["storage"]),
                "sku": row["sku"],
                "default_code": row["default_code"],
                "product_name": row["product_name"],
            }
        )
    for items in products_by_sku.values():
        items.sort(key=lambda item: (int(item["storage"]) if str(item["storage"]).isdecimal() else 0, item["storage"]))

    colors_by_sku: dict[str, list[dict[str, Any]]] = {}
    for row in color_rows:
        colors_by_sku.setdefault(row["device_sku"], []).append(
            {
                "color_code": row["color_code"],
                "color": row["color"],
            }
        )

    all_items: list[dict[str, Any]] = []
    latest_updated_at: Optional[datetime] = None
    missing_colors_count = 0
    missing_products_count = 0

    for row in model_rows:
        sku = row["device_sku"]
        prods = products_by_sku.get(sku, [])
        cols = colors_by_sku.get(sku, [])
        if not cols:
            missing_colors_count += 1
        if not prods:
            missing_products_count += 1
        updated_at = row.get("updated_at")
        if updated_at is not None and (latest_updated_at is None or updated_at > latest_updated_at):
            latest_updated_at = updated_at
        all_items.append(
            {
                "device_sku": sku,
                "marketing_name": row.get("marketing_name"),
                "display_name": row.get("display_name"),
                "series": row.get("series"),
                "products": prods,
                "colors": cols,
                "updated_at": updated_at,
            }
        )

    filtered = all_items
    if device_type and device_type.strip():
        dt = device_type.strip().casefold()
        prefixes = {
            "iphone": ("iphone",),
            "ipad": ("ipad",),
            "mac": ("mac", "imac"),
            "watch": ("watch",),
        }.get(dt, (dt,))
        filtered = [
            item
            for item in filtered
            if any(
                (item.get("device_sku") or "").casefold().startswith(prefix)
                or (item.get("marketing_name") or "").casefold().startswith(prefix)
                for prefix in prefixes
            )
        ]

    if missing == "colors":
        filtered = [item for item in filtered if not item["colors"]]
    elif missing == "products":
        filtered = [item for item in filtered if not item["products"]]
    elif missing == "complete":
        filtered = [item for item in filtered if item["colors"] and item["products"]]

    if q and q.strip():
        needle = q.strip().casefold()

        def _matches(item: dict[str, Any]) -> bool:
            for val in (item.get("device_sku"), item.get("marketing_name"), item.get("display_name"), item.get("series")):
                if val and needle in str(val).casefold():
                    return True
            for p in item["products"]:
                for val in (p.get("sku"), p.get("default_code"), p.get("product_name"), p.get("storage_label"), p.get("storage")):
                    if val and needle in str(val).casefold():
                        return True
            for c in item["colors"]:
                for val in (c.get("color_code"), c.get("color")):
                    if val and needle in str(val).casefold():
                        return True
            return False

        filtered = [item for item in filtered if _matches(item)]

    total = len(filtered)
    total_pages = ceil(total / limit) if total > 0 else 0
    offset = (page - 1) * limit
    page_items = filtered[offset : offset + limit]

    version = None
    last_sync = None
    if cache is not None:
        try:
            version = await cache.get(CATALOG_VERSION_KEY)
            raw_last = await cache.get(CATALOG_LAST_SYNC_KEY)
            if raw_last:
                last_sync = json.loads(raw_last)
        except (RedisError, ValueError):
            pass

    return {
        "summary": {
            "configured": bool(settings.erp_mappings_url),
            "version": version,
            "models_count": len(model_rows),
            "products_count": len(product_rows),
            "colors_count": len(color_rows),
            "missing_colors_count": missing_colors_count,
            "missing_products_count": missing_products_count,
            "updated_at": latest_updated_at,
            "last_sync": last_sync,
        },
        "items": page_items,
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
        "has_more": offset + limit < total,
    }
