"""附件上传、元数据查询与软删除接口（元数据强制 RSA 加密，文件内容存储在腾讯云 COS）。"""

import asyncio
import json
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, Response, UploadFile

from app.api.deps import DEFAULT_LIMIT, DEFAULT_PAGE, Limit, Page, SessionDep, require_reader
from app.core.rsa_crypto import RsaDecryptionError
from app.services import attachment as attachment_service

router = APIRouter(prefix="/attachments", tags=["attachments"])


def _optional_uuid(value, field_name: str) -> Optional[UUID]:
    if value in (None, ""):
        return None
    try:
        return UUID(str(value))
    except ValueError as error:
        raise HTTPException(422, f"{field_name} 不是有效的 UUID") from error


@router.post("")
async def create_attachment(
    request: Request,
    response: Response,
    session: SessionDep,
    file: UploadFile = File(...),
    data: str = Form(...),
):
    """流式接收不超过 50MB 的附件并写入 COS；表单元数据必须通过 RSA 加密放入 data 字段。"""
    try:
        plain = await asyncio.to_thread(request.app.state.rsa.decrypt_chunked, data)
        payload = json.loads(plain.decode("utf-8"))
    except (RsaDecryptionError, ValueError, UnicodeDecodeError) as error:
        raise HTTPException(400, "附件元数据必须使用 RSA 加密传输") from error
    if not isinstance(payload, dict):
        raise HTTPException(400, "附件元数据格式无效")

    source = str(payload.get("source") or "ios").strip() or "ios"
    request.state.auth_source = source
    if payload.get("imei"):
        request.state.log_imei = str(payload["imei"])

    extra = payload.get("metadata")
    metadata_str = json.dumps(extra, ensure_ascii=False) if isinstance(extra, dict) else (
        extra if isinstance(extra, str) else None
    )

    status, result = await attachment_service.upload_attachment(
        session,
        request.app.state.cos,
        file,
        source,
        imei=payload.get("imei"),
        imei2=payload.get("imei2"),
        serial_number=payload.get("serial_number"),
        manufacturer=payload.get("manufacturer") or "Apple",
        device_class=payload.get("device_class") or "iPhone",
        device_id=_optional_uuid(payload.get("device_id"), "device_id"),
        inspection_id=_optional_uuid(payload.get("inspection_id"), "inspection_id"),
        attachment_id=_optional_uuid(payload.get("attachment_id"), "attachment_id"),
        category=payload.get("category") or "general",
        captured_at=payload.get("captured_at"),
        metadata=metadata_str,
    )
    response.status_code = status
    return result


@router.get("", dependencies=[Depends(require_reader)])
async def list_attachments_route(
    request: Request,
    session: SessionDep,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
    cursor: Optional[str] = None,
    category: Optional[str] = None,
    classification: Optional[str] = None,
    include_url: bool = False,
):
    """分页查询全量附件列表，支持按 category 与 normal/abnormal 分类筛选（缺省 limit=80, page=1）。"""
    return await attachment_service.list_attachments(
        session,
        request.app.state.cos,
        limit=limit,
        page=page,
        cursor=cursor,
        category=category,
        classification=classification,
        include_url=include_url,
    )


@router.get("/{uuid}", dependencies=[Depends(require_reader)])
async def attachment_detail(uuid: UUID, request: Request, session: SessionDep, include_url: bool = False):
    """查询单个附件元数据，按需返回短期 COS 预签名下载链接。"""
    return await attachment_service.get_attachment(session, request.app.state.cos, uuid, include_url=include_url)


@router.delete("/{uuid}", status_code=204, dependencies=[Depends(require_reader)])
async def delete_attachment(uuid: UUID, session: SessionDep):
    """逻辑删除附件索引记录。"""
    await attachment_service.soft_delete_attachment(session, uuid)
    return Response(status_code=204)
