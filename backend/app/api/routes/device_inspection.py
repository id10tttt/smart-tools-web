"""质检上报与详情查询。"""

from uuid import UUID

from fastapi import APIRouter, Depends, Request, Response

from app.api.deps import BatchBody, CurrentSource, SessionDep, require_reader
from app.models.device_inspection import Inspection, InspectionInput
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
