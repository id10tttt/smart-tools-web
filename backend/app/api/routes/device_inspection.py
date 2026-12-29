"""质检上报、详情、报告下载与关联附件查询。"""

import json
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Request, Response

from app.api.deps import BatchBody, DEFAULT_LIMIT, DEFAULT_PAGE, Limit, Page, SessionDep, require_reader
from app.models.device_inspection import Inspection, InspectionInput
from app.services import attachment as attachment_service
from app.services.catalog import get_active_catalog
from app.services.device_ingest import submit
from app.services.device_query import detail, get_profile

router = APIRouter(prefix="/inspections", tags=["inspections"])


@router.post("")
async def inspection(body: InspectionInput, request: Request, response: Response, session: SessionDep):
    """保存单次质检并返回事件处理状态。"""
    request.state.auth_source = body.source
    catalog = await get_active_catalog(request.app.state, session)
    results = await submit(session, InspectionInput, [body], body.source, catalog)
    response.status_code = results[0]["status"]
    return results[0]


@router.post("/batch")
async def inspections(body: BatchBody, request: Request, session: SessionDep):
    """按输入顺序返回批量质检结果。"""
    first_source = body[0].get("source") if body and isinstance(body[0], dict) else None
    if isinstance(first_source, str):
        request.state.auth_source = first_source
    catalog = await get_active_catalog(request.app.state, session)
    results = await submit(session, InspectionInput, body, None, catalog)
    return {"items": results}


@router.get("/{uuid}", dependencies=[Depends(require_reader)])
async def inspection_detail(uuid: UUID, session: SessionDep):
    """读取指定质检记录。"""
    return await detail(session, Inspection, uuid)


@router.get("/{uuid}/download", dependencies=[Depends(require_reader)])
async def download_inspection_report(uuid: UUID, session: SessionDep):
    """以 JSON 文件附件形式下载完整质检报告及设备主档摘要。"""
    record = await detail(session, Inspection, uuid)
    device = await get_profile(session, record["device_id"], sources=False)
    tag = device.get("imei") or device.get("serial_number") or str(uuid)[:8]
    filename = f"inspection-report-{tag}-{str(uuid)[:8]}.json"
    bundle = {
        "device": device,
        "inspection": record,
    }
    content = json.dumps(bundle, ensure_ascii=False, indent=2, default=str).encode("utf-8")
    return Response(
        content=content,
        media_type="application/json; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/{uuid}/attachments", dependencies=[Depends(require_reader)])
async def inspection_attachments(
    uuid: UUID,
    request: Request,
    session: SessionDep,
    limit: Limit = DEFAULT_LIMIT,
    page: Page = DEFAULT_PAGE,
    cursor: Optional[str] = None,
    classification: Optional[str] = None,
    include_url: bool = False,
):
    """分页读取指定质检记录的关联附件（缺省 limit=80, page=1）。"""
    return await attachment_service.list_attachments(
        session,
        request.app.state.cos,
        inspection_uuid=uuid,
        limit=limit,
        page=page,
        cursor=cursor,
        classification=classification,
        include_url=include_url,
    )
