"""质检上报、详情与关联附件查询。"""

from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Request, Response

from app.api.deps import BatchBody, CurrentSource, Limit, SessionDep, require_reader
from app.models.device_inspection import Inspection, InspectionInput
from app.services import attachment as attachment_service
from app.services.device_ingest import submit
from app.services.device_query import detail

router = APIRouter(prefix="/inspections", tags=["inspections"])


@router.post("")
async def inspection(
    body: InspectionInput, request: Request, response: Response, session: SessionDep, source: CurrentSource
):
    """保存单次质检并返回事件处理状态。"""
    results = await submit(session, InspectionInput, [body], source, request.app.state.catalog)
    response.status_code = results[0]["status"]
    return results[0]


@router.post("/batch")
async def inspections(body: BatchBody, request: Request, session: SessionDep, source: CurrentSource):
    """按输入顺序返回批量质检结果。"""
    results = await submit(session, InspectionInput, body, source, request.app.state.catalog)
    return {"items": results}


@router.get("/{uuid}", dependencies=[Depends(require_reader)])
async def inspection_detail(uuid: UUID, session: SessionDep):
    """读取指定质检记录。"""
    return await detail(session, Inspection, uuid)


@router.get("/{uuid}/attachments", dependencies=[Depends(require_reader)])
async def inspection_attachments(
    uuid: UUID,
    request: Request,
    session: SessionDep,
    limit: Limit = 30,
    cursor: Optional[str] = None,
    include_url: bool = False,
):
    """分页读取指定质检记录的关联附件。"""
    return await attachment_service.list_attachments(
        session,
        request.app.state.cos,
        inspection_uuid=uuid,
        limit=limit,
        cursor=cursor,
        include_url=include_url,
    )
