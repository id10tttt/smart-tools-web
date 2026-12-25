"""附件元数据入库、COS 上传与按设备/质检查询。"""

import asyncio
import hashlib
import json
import os
import re
import tempfile
from concurrent.futures import Executor
from datetime import UTC, datetime
from math import ceil
from pathlib import Path
from types import SimpleNamespace
from typing import Optional
from uuid import UUID, uuid4

from fastapi import HTTPException, UploadFile
from sqlalchemy import func, select, text, tuple_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import MAX_ATTACHMENT_SIZE
from app.models import Attachment, Device, Inspection
from app.models.common import EventInput, event_time
from app.models.device_identifier import Identity
from app.services.camera_dataset import (
    DEFAULT_CAMERA_DATASET_PREFIX,
    is_camera_dataset_sample,
    prepare_camera_sample,
)
from app.services.cos_storage import CosStorage, build_object_key, sanitize_filename
from app.services.device_identity import bind_identity, compatible, find_identifiers

CHUNK_SIZE = 1024 * 1024
SAFE_CATEGORY = re.compile(r"^[a-zA-Z0-9_.-]{1,64}$")
HIGHLIGHT_GIF_CATEGORY = "inspection_highlight_gif"
GIF_HEADERS = (b"GIF87a", b"GIF89a")


def _validate_highlight_gif(temp_path: Path, filename: str) -> tuple[str, str]:
    """校验质检缩时附件为合法 GIF 魔数，并规范化后缀与 MIME 类型。"""
    with temp_path.open("rb") as handle:
        header = handle.read(6)
    if header not in GIF_HEADERS:
        raise HTTPException(422, "质检缩时附件必须为有效的 GIF 文件")
    normalized_name = filename if filename.lower().endswith(".gif") else f"{filename}.gif"
    return normalized_name, "image/gif"


def _parse_optional_uuid(raw: object) -> Optional[UUID]:
    if not raw or not isinstance(raw, str):
        return None
    try:
        return UUID(raw.strip())
    except ValueError:
        return None


def serialize_attachment(
    row: Attachment,
    device_uuid: UUID,
    inspection_uuid: Optional[UUID] = None,
    cos: Optional[CosStorage] = None,
    include_url: bool = False,
) -> dict:
    """返回附件公开字段，按需附带 COS 短期预签名下载链接。"""
    data = {
        "uuid": row.uuid,
        "device_id": device_uuid,
        "inspection_id": inspection_uuid,
        "source": row.source,
        "imei": row.imei,
        "serial_number": row.serial_number,
        "category": row.category,
        "filename": row.filename,
        "content_type": row.content_type,
        "size_bytes": row.size_bytes,
        "sha256": row.sha256,
        "bucket": row.bucket,
        "object_key": row.object_key,
        "metadata": row.extra_metadata,
        "captured_at": row.captured_at,
        "created_at": row.created_at,
    }
    if include_url and cos is not None:
        data["download_url"] = cos.presign_get_url(row.object_key)
    return data


def _write_and_hash_chunk(handle, hasher, chunk: bytes) -> None:
    """在工作线程中同步计算 SHA256 并落盘，避免大文件分块阻塞事件循环。"""
    hasher.update(chunk)
    handle.write(chunk)


async def _spool_upload(upload: UploadFile, executor: Optional[Executor] = None) -> tuple[Path, int, str]:
    """分块落盘并计算 SHA256，超出 50MB 立即中断并清理临时文件。"""
    loop = asyncio.get_running_loop()
    hasher = hashlib.sha256()
    total = 0
    fd, raw_path = tempfile.mkstemp(prefix="smart-att-")
    path = Path(raw_path)
    try:
        with os.fdopen(fd, "wb") as handle:
            while True:
                chunk = await upload.read(CHUNK_SIZE)
                if not chunk:
                    break
                total += len(chunk)
                if total > MAX_ATTACHMENT_SIZE:
                    raise HTTPException(413, "附件大小超过 50MB 限制")
                await loop.run_in_executor(executor, _write_and_hash_chunk, handle, hasher, chunk)
        if total == 0:
            raise HTTPException(422, "附件内容不能为空")
        return path, total, hasher.hexdigest()
    except Exception:
        path.unlink(missing_ok=True)
        raise


def _parse_metadata(raw: Optional[str]) -> dict:
    """校验附加元数据为合法 JSON 对象，并拒绝包含凭据等敏感字段。"""
    if not raw:
        return {}
    try:
        parsed = json.loads(raw)
    except ValueError as error:
        raise HTTPException(422, "metadata 必须为合法 JSON") from error
    if not isinstance(parsed, dict):
        raise HTTPException(422, "metadata 必须为 JSON 对象")
    try:
        EventInput.check_payload(parsed)
    except ValueError as error:
        raise HTTPException(422, str(error)) from error
    return parsed


def _parse_captured_at(raw: Optional[str]) -> datetime:
    """解析可选采集时间，缺省使用当前 UTC 时间。"""
    if not raw:
        return datetime.now(UTC)
    try:
        parsed = datetime.fromisoformat(raw.replace("Z", "+00:00"))
        if not parsed.tzinfo:
            raise ValueError("缺少时区信息")
        return event_time(parsed)
    except ValueError as error:
        raise HTTPException(422, "captured_at 格式无效") from error


async def _lock_keys(session: AsyncSession, keys: set[str]) -> None:
    """按固定顺序获取事务锁，防止并发建档和重复附件竞争。"""
    await session.execute(text("""
        SELECT pg_advisory_xact_lock(lock_id)
        FROM (SELECT DISTINCT hashtextextended(k, 0) AS lock_id
              FROM unnest(CAST(:keys AS text[])) AS k ORDER BY lock_id) AS ordered
    """), {"keys": list(keys)})


async def _resolve_or_create_device(
    session: AsyncSession,
    identity: Optional[Identity],
    device_uuid: Optional[UUID],
    inspection_uuid: Optional[UUID],
    at: datetime,
) -> tuple[Device, Optional[Inspection]]:
    """按 IMEI/SN 或设备 UUID 解析或建档设备，并校验质检归属一致。"""
    inspection: Optional[Inspection] = None
    if inspection_uuid:
        inspection = await session.scalar(select(Inspection).where(Inspection.uuid == inspection_uuid))
        if not inspection:
            raise HTTPException(404, "关联质检记录不存在")

    if device_uuid:
        device = await session.scalar(select(Device).where(Device.uuid == device_uuid).with_for_update())
        if not device:
            raise HTTPException(404, "设备不存在")
        if identity and not compatible(device, identity):
            raise HTTPException(409, "identity_conflict")
        if inspection and inspection.device_id != device.id:
            raise HTTPException(409, "inspection_device_conflict")
        if identity:
            existing_ids = await find_identifiers(session, identity.keys())
            id_map = {(i.namespace, i.identifier_type, i.identifier_value): i for i in existing_ids}
            if any(row.device_id != device.id for row in id_map.values()):
                raise HTTPException(409, "identity_conflict")
            owners = {k: device for k in id_map}
            bind_identity(device, SimpleNamespace(identity=identity, at=at), id_map, owners)
            for key, identifier in id_map.items():
                if identifier.device_id is None:
                    identifier.device_id = device.id
                    session.add(identifier)
        return device, inspection

    if not identity:
        if inspection:
            device = await session.scalar(select(Device).where(Device.id == inspection.device_id).with_for_update())
            if not device:
                raise HTTPException(404, "设备不存在")
            return device, inspection
        raise HTTPException(422, "需要提供 imei、serial_number、device_id 或 inspection_id")

    found = await find_identifiers(session, identity.keys())
    id_map = {(i.namespace, i.identifier_type, i.identifier_value): i for i in found}
    device_ids = {i.device_id for i in found}
    if len(device_ids) > 1:
        raise HTTPException(409, "identity_conflict")
    device: Optional[Device] = None
    if device_ids:
        device = await session.scalar(select(Device).where(Device.id == next(iter(device_ids))).with_for_update())
        if device and not compatible(device, identity):
            raise HTTPException(409, "identity_conflict")
    if inspection and device and inspection.device_id != device.id:
        raise HTTPException(409, "inspection_device_conflict")
    if inspection and device is None:
        device = await session.scalar(select(Device).where(Device.id == inspection.device_id).with_for_update())
        if device and not compatible(device, identity):
            raise HTTPException(409, "inspection_device_conflict")

    created = device is None
    if device is None:
        device = Device(uuid=uuid4(), revision=0, field_sources={}, first_seen_at=at, last_seen_at=at)
        session.add(device)
        await session.flush()

    owners = {key: device for key in id_map}
    bind_identity(device, SimpleNamespace(identity=identity, at=at), id_map, owners)
    if created:
        device.revision = 1
    for key, identifier in id_map.items():
        if identifier.device_id is None:
            identifier.device_id = device.id
            session.add(identifier)
    return device, inspection


async def _try_resolve_existing_unlocked(
    session: AsyncSession,
    identity: Optional[Identity],
    device_uuid: Optional[UUID],
    inspection_uuid: Optional[UUID],
) -> Optional[tuple[Device, Optional[Inspection]]]:
    """无锁快路径：设备与全部标识已存在且归属一致时直接复用，不抢占设备行锁/咨询锁，避免阻塞同设备的质检报告写入。"""
    inspection: Optional[Inspection] = None
    if inspection_uuid:
        inspection = await session.scalar(select(Inspection).where(Inspection.uuid == inspection_uuid))
        if not inspection:
            return None

    if device_uuid:
        device = await session.scalar(select(Device).where(Device.uuid == device_uuid))
        if not device:
            return None
        if identity:
            if not compatible(device, identity):
                return None
            existing_ids = await find_identifiers(session, identity.keys())
            if len(existing_ids) < len(identity.keys()) or any(row.device_id != device.id for row in existing_ids):
                return None
        if inspection and inspection.device_id != device.id:
            return None
        return device, inspection

    if not identity:
        if inspection:
            device = await session.scalar(select(Device).where(Device.id == inspection.device_id))
            return (device, inspection) if device else None
        return None

    found = await find_identifiers(session, identity.keys())
    if len(found) < len(identity.keys()):
        return None
    device_ids = {i.device_id for i in found}
    if len(device_ids) != 1:
        return None
    device = await session.scalar(select(Device).where(Device.id == next(iter(device_ids))))
    if not device or not compatible(device, identity):
        return None
    if inspection and inspection.device_id != device.id:
        return None
    return device, inspection


async def upload_attachment(
    session: AsyncSession,
    cos: Optional[CosStorage],
    upload: UploadFile,
    source: str,
    *,
    imei: Optional[str] = None,
    imei2: Optional[str] = None,
    serial_number: Optional[str] = None,
    manufacturer: str = "Apple",
    device_class: str = "iPhone",
    device_id: Optional[UUID] = None,
    inspection_id: Optional[UUID] = None,
    attachment_id: Optional[UUID] = None,
    category: str = "general",
    captured_at: Optional[str] = None,
    metadata: Optional[str] = None,
    executor: Optional[Executor] = None,
) -> tuple[int, dict]:
    """校验并流式上传附件到 COS，同时在 PostgreSQL 记录设备关联索引。"""
    if cos is None:
        raise HTTPException(503, "对象存储未配置")
    if not SAFE_CATEGORY.match(category):
        raise HTTPException(422, "category 格式无效")

    identity: Optional[Identity] = None
    if any((imei, imei2, serial_number)):
        try:
            identity = Identity(
                imei=imei or None,
                imei2=imei2 or None,
                serial_number=serial_number or None,
                manufacturer=manufacturer,
                device_class=device_class,
            )
        except ValueError as error:
            raise HTTPException(422, str(error)) from error

    extra_metadata = _parse_metadata(metadata)
    at = _parse_captured_at(captured_at)
    filename = sanitize_filename(upload.filename)
    content_type = (upload.content_type or "application/octet-stream").split(";")[0].strip() or "application/octet-stream"
    att_uuid = attachment_id or uuid4()

    temp_path, size_bytes, digest = await _spool_upload(upload, executor=executor)
    uploaded_keys: list[str] = []

    try:
        if category == HIGHLIGHT_GIF_CATEGORY:
            loop = asyncio.get_running_loop()
            filename, content_type = await loop.run_in_executor(executor, _validate_highlight_gif, temp_path, filename)

        # 第一阶段：优先走无锁只读快路径（设备已建档时绝不加设备锁，避免阻塞同设备的质检报告上报）；
        # 仅在需要建档或补充新标识绑定时才进入短事务加锁路径，且绝不在事务内执行 COS 网络 I/O。
        resolved_fast = None
        async with session.begin():
            existing = await session.scalar(select(Attachment).where(Attachment.uuid == att_uuid))
            if existing:
                if existing.deleted_at is not None or existing.sha256 != digest:
                    raise HTTPException(409, "attachment_conflict")
                dev_uuid = await session.scalar(select(Device.uuid).where(Device.id == existing.device_id))
                insp_uuid = (
                    await session.scalar(select(Inspection.uuid).where(Inspection.id == existing.inspection_id))
                    if existing.inspection_id
                    else None
                )
                return 200, {
                    "duplicate": True,
                    **serialize_attachment(existing, dev_uuid, insp_uuid),
                }
            resolved_fast = await _try_resolve_existing_unlocked(session, identity, device_id, inspection_id)
            if resolved_fast is not None:
                device, inspection = resolved_fast
                dev_id, dev_uuid = device.id, device.uuid
                dev_imei = (identity.imei if identity else None) or device.imei
                dev_sn = (identity.serial_number if identity else None) or device.serial_number
                dev_model = device.product_type
                insp_id = inspection.id if inspection else None
                insp_uuid = inspection.uuid if inspection else None

        if resolved_fast is None:
            lock_keys = {f"attachment:{att_uuid}"}
            if identity:
                lock_keys.update(str(k) for k in identity.keys())
            if device_id:
                lock_keys.add(f"device:{device_id}")

            async with session.begin():
                await _lock_keys(session, lock_keys)
                existing = await session.scalar(select(Attachment).where(Attachment.uuid == att_uuid))
                if existing:
                    if existing.deleted_at is not None or existing.sha256 != digest:
                        raise HTTPException(409, "attachment_conflict")
                    dev_uuid = await session.scalar(select(Device.uuid).where(Device.id == existing.device_id))
                    insp_uuid = (
                        await session.scalar(select(Inspection.uuid).where(Inspection.id == existing.inspection_id))
                        if existing.inspection_id
                        else None
                    )
                    return 200, {
                        "duplicate": True,
                        **serialize_attachment(existing, dev_uuid, insp_uuid),
                    }

                device, inspection = await _resolve_or_create_device(session, identity, device_id, inspection_id, at)
                dev_id, dev_uuid = device.id, device.uuid
                dev_imei = (identity.imei if identity else None) or device.imei
                dev_sn = (identity.serial_number if identity else None) or device.serial_number
                dev_model = device.product_type
                insp_id = inspection.id if inspection else None
                insp_uuid = inspection.uuid if inspection else None

        # 若为质检缩时 GIF 且未传顶层 inspection_id，按 metadata.report_id 自动尝试关联同设备最新质检记录。
        if category == HIGHLIGHT_GIF_CATEGORY and insp_id is None:
            report_uuid = _parse_optional_uuid(extra_metadata.get("report_id"))
            if report_uuid is not None:
                async with session.begin():
                    matched = await session.scalar(
                        select(Inspection)
                        .where(Inspection.device_id == dev_id, Inspection.report_id == report_uuid)
                        .order_by(Inspection.completed_at.desc(), Inspection.id.desc())
                        .limit(1)
                    )
                    if matched is not None:
                        insp_id = matched.id
                        insp_uuid = matched.uuid

        # 第二阶段：事务外使用独立附件线程池将本地临时文件上传至腾讯云 COS。
        # 若为携带 normal/abnormal 分类的 camera_sample，按与 ERP 对齐的目录结构归档原图与旁挂标注索引 JSON。
        cos_kwargs = {"executor": executor} if isinstance(cos, CosStorage) and executor is not None else {}
        dataset_keys: Optional[list[str]] = None
        stored_metadata = dict(extra_metadata)
        if is_camera_dataset_sample(category, extra_metadata):
            dataset_prefix = getattr(cos, "camera_dataset_prefix", DEFAULT_CAMERA_DATASET_PREFIX)
            prepared = await prepare_camera_sample(
                extra_metadata,
                temp_path,
                sha256=digest,
                sample_uuid=att_uuid,
                captured_at=at,
                fallback_content_type=content_type,
                fallback_model=dev_model,
                fallback_imei=dev_imei,
                fallback_sn=dev_sn,
                prefix=dataset_prefix,
                executor=executor,
            )
            content_type = prepared.content_type
            for img_key, sidecar_key in zip(prepared.image_keys, prepared.sidecar_keys):
                await cos.upload_file(img_key, temp_path, content_type, **cos_kwargs)
                uploaded_keys.append(img_key)
                if hasattr(cos, "put_bytes"):
                    await cos.put_bytes(
                        sidecar_key, prepared.index_bytes, "application/json; charset=utf-8", **cos_kwargs
                    )
                    uploaded_keys.append(sidecar_key)
            if hasattr(cos, "put_bytes"):
                await cos.put_bytes(
                    prepared.complete_index_key,
                    prepared.index_bytes,
                    "application/json; charset=utf-8",
                    **cos_kwargs,
                )
                uploaded_keys.append(prepared.complete_index_key)
            object_key = prepared.image_keys[0]
            dataset_keys = prepared.image_keys
            stored_metadata.update(
                {
                    "classification": prepared.index_dict["classification"],
                    "categories": prepared.index_dict["categories"],
                    "issues": prepared.index_dict["issues"],
                    "remarks": prepared.index_dict["remarks"],
                    "camera": prepared.index_dict["camera"],
                    "model": prepared.index_dict["model"],
                    "device": prepared.index_dict["device"],
                    "annotation_status": prepared.index_dict["annotation_status"],
                    "width": prepared.index_dict["width"],
                    "height": prepared.index_dict["height"],
                    "image_keys": prepared.image_keys,
                    "sidecar_keys": prepared.sidecar_keys,
                    "complete_index_key": prepared.complete_index_key,
                }
            )
        else:
            object_key = build_object_key(cos.prefix, category, at, dev_uuid, att_uuid, filename)
            await cos.upload_file(object_key, temp_path, content_type, **cos_kwargs)
            uploaded_keys.append(object_key)

        # 第三阶段：短事务写入附件元数据索引。
        row = Attachment(
            uuid=att_uuid,
            device_id=dev_id,
            inspection_id=insp_id,
            source=source,
            imei=dev_imei,
            serial_number=dev_sn,
            category=category,
            filename=filename,
            content_type=content_type,
            size_bytes=size_bytes,
            sha256=digest,
            bucket=cos.bucket,
            object_key=object_key,
            extra_metadata=stored_metadata,
            captured_at=at,
        )
        try:
            async with session.begin():
                session.add(row)
                await session.flush()
                await session.refresh(row)
        except IntegrityError as error:
            for key in uploaded_keys:
                await cos.delete_object(key, **cos_kwargs)
            uploaded_keys.clear()
            async with session.begin():
                existing = await session.scalar(select(Attachment).where(Attachment.uuid == att_uuid))
                if existing and existing.deleted_at is None and existing.sha256 == digest:
                    return 200, {
                        "duplicate": True,
                        **serialize_attachment(existing, dev_uuid, insp_uuid),
                    }
            raise HTTPException(409, "attachment_conflict") from error

        result = {
            "duplicate": False,
            **serialize_attachment(row, dev_uuid, insp_uuid),
        }
        if dataset_keys is not None:
            result["keys"] = dataset_keys
        return 201, result
    except Exception:
        cos_kwargs = {"executor": executor} if isinstance(cos, CosStorage) and executor is not None else {}
        for key in uploaded_keys:
            await cos.delete_object(key, **cos_kwargs)
        raise
    finally:
        temp_path.unlink(missing_ok=True)


async def get_attachment(
    session: AsyncSession, cos: Optional[CosStorage], uuid: UUID, include_url: bool = False
) -> dict:
    """读取单个附件元数据，按需签发短期 COS 下载链接。"""
    row = await session.scalar(
        select(Attachment).where(Attachment.uuid == uuid, Attachment.deleted_at.is_(None))
    )
    if not row:
        raise HTTPException(404, "附件不存在")
    device_uuid = await session.scalar(select(Device.uuid).where(Device.id == row.device_id))
    inspection_uuid = (
        await session.scalar(select(Inspection.uuid).where(Inspection.id == row.inspection_id))
        if row.inspection_id
        else None
    )
    return serialize_attachment(row, device_uuid, inspection_uuid, cos=cos, include_url=include_url)


async def soft_delete_attachment(session: AsyncSession, uuid: UUID) -> None:
    """逻辑删除附件索引，保留 COS 对象便于审计和生命周期统一清理。"""
    async with session.begin():
        row = await session.scalar(
            select(Attachment).where(Attachment.uuid == uuid, Attachment.deleted_at.is_(None)).with_for_update()
        )
        if not row:
            raise HTTPException(404, "附件不存在")
        row.deleted_at = datetime.now(UTC)


async def list_attachments(
    session: AsyncSession,
    cos: Optional[CosStorage],
    *,
    device_uuid: Optional[UUID] = None,
    inspection_uuid: Optional[UUID] = None,
    limit: int = 80,
    page: int = 1,
    cursor: Optional[str] = None,
    category: Optional[str] = None,
    classification: Optional[str] = None,
    include_url: bool = False,
) -> dict:
    """按设备或质检记录分页查询附件列表（缺省 limit=80, page=1，兼容 cursor，支持按 normal/abnormal 过滤）。"""
    query = select(Attachment).where(Attachment.deleted_at.is_(None))
    fixed_device_uuid = device_uuid
    fixed_inspection_uuid = inspection_uuid

    if device_uuid is not None:
        dev_id = await session.scalar(select(Device.id).where(Device.uuid == device_uuid))
        if dev_id is None:
            raise HTTPException(404, "设备不存在")
        query = query.where(Attachment.device_id == dev_id)

    if inspection_uuid is not None:
        insp = await session.execute(select(Inspection.id, Inspection.device_id).where(Inspection.uuid == inspection_uuid))
        insp_row = insp.first()
        if insp_row is None:
            raise HTTPException(404, "质检记录不存在")
        query = query.where(Attachment.inspection_id == insp_row.id)
        if fixed_device_uuid is None:
            fixed_device_uuid = await session.scalar(select(Device.uuid).where(Device.id == insp_row.device_id))

    if category:
        query = query.where(Attachment.category == category)

    if classification:
        query = query.where(Attachment.extra_metadata["classification"].astext == classification)

    if cursor:
        try:
            stamp, row_id = cursor.split("|")
            before = datetime.fromisoformat(stamp)
            if not before.tzinfo or not 0 < int(row_id) < 2**63:
                raise ValueError
        except ValueError as error:
            raise HTTPException(422, "游标无效") from error
        total = int((await session.scalar(select(func.count()).select_from(query.subquery()))) or 0)
        ordered = (
            query.where(tuple_(Attachment.captured_at, Attachment.id) < (before, int(row_id)))
            .order_by(Attachment.captured_at.desc(), Attachment.id.desc())
            .limit(limit + 1)
        )
        rows = list(await session.scalars(ordered))
    else:
        offset = (page - 1) * limit
        window_query = (
            query.add_columns(func.count().over().label("_total_count"))
            .order_by(Attachment.captured_at.desc(), Attachment.id.desc())
            .offset(offset)
            .limit(limit + 1)
        )
        result_rows = (await session.execute(window_query)).all()
        rows = [r[0] for r in result_rows]
        if result_rows:
            total = int(result_rows[0][1])
        elif page > 1:
            total = int((await session.scalar(select(func.count()).select_from(query.subquery()))) or 0)
        else:
            total = 0
    total_pages = ceil(total / limit) if total > 0 else 0
    following = None
    has_more = len(rows) > limit
    if has_more:
        last = rows[limit - 1]
        following = f"{last.captured_at.isoformat()}|{last.id}"
    page_rows = rows[:limit]

    insp_ids = {r.inspection_id for r in page_rows if r.inspection_id}
    insp_uuids = {}
    if fixed_inspection_uuid is None and insp_ids:
        insp_rows = await session.execute(select(Inspection.id, Inspection.uuid).where(Inspection.id.in_(insp_ids)))
        insp_uuids = {r.id: r.uuid for r in insp_rows}

    device_uuids = {}
    if fixed_device_uuid is None and page_rows:
        dev_ids = {r.device_id for r in page_rows}
        dev_rows = await session.execute(select(Device.id, Device.uuid).where(Device.id.in_(dev_ids)))
        device_uuids = {r.id: r.uuid for r in dev_rows}

    items = [
        serialize_attachment(
            row,
            fixed_device_uuid or device_uuids.get(row.device_id),
            fixed_inspection_uuid or (insp_uuids.get(row.inspection_id) if row.inspection_id else None),
            cos=cos,
            include_url=include_url,
        )
        for row in page_rows
    ]
    return {
        "items": items,
        "next_cursor": following,
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
        "has_more": has_more,
    }
