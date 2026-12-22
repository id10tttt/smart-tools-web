"""附件上传、元数据查询与软删除接口（文件内容存储在腾讯云 COS）。"""

from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, Request, Response, UploadFile

from app.api.deps import CurrentSource, SessionDep, require_reader
from app.services import attachment as attachment_service

router = APIRouter(prefix="/attachments", tags=["attachments"])


@router.post("")
async def create_attachment(
    request: Request,
    response: Response,
    session: SessionDep,
    source: CurrentSource,
    file: UploadFile = File(...),
    imei: Optional[str] = Form(default=None),
    imei2: Optional[str] = Form(default=None),
    serial_number: Optional[str] = Form(default=None),
    manufacturer: str = Form(default="Apple"),
    device_class: str = Form(default="iPhone"),
    device_id: Optional[UUID] = Form(default=None),
    inspection_id: Optional[UUID] = Form(default=None),
    attachment_id: Optional[UUID] = Form(default=None),
    category: str = Form(default="general"),
    captured_at: Optional[str] = Form(default=None),
    metadata: Optional[str] = Form(default=None),
):
    """流式接收不超过 50MB 的附件并写入 COS，PostgreSQL 仅记录设备关联索引。"""
    status, data = await attachment_service.upload_attachment(
        session,
        request.app.state.cos,
        file,
        source,
        imei=imei,
        imei2=imei2,
        serial_number=serial_number,
        manufacturer=manufacturer,
        device_class=device_class,
        device_id=device_id,
        inspection_id=inspection_id,
        attachment_id=attachment_id,
        category=category,
        captured_at=captured_at,
        metadata=metadata,
    )
    response.status_code = status
    return data


@router.get("/{uuid}", dependencies=[Depends(require_reader)])
async def attachment_detail(uuid: UUID, request: Request, session: SessionDep, include_url: bool = False):
    """查询单个附件元数据，按需返回短期 COS 预签名下载链接。"""
    return await attachment_service.get_attachment(session, request.app.state.cos, uuid, include_url=include_url)


@router.delete("/{uuid}", status_code=204, dependencies=[Depends(require_reader)])
async def delete_attachment(uuid: UUID, session: SessionDep):
    """逻辑删除附件索引记录。"""
    await attachment_service.soft_delete_attachment(session, uuid)
    return Response(status_code=204)
