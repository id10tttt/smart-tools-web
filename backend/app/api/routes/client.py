"""兼容桌面业务对象和 iOS 原始上传结构（外层由全局中间件强制 RSA 解密）。"""

import json
from typing import Optional
from uuid import UUID, uuid5

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import ConfigDict, Field
from sqlmodel import SQLModel

from app.api.deps import SessionDep
from app.models.device_inspection import InspectionInput, Report
from app.models.device_snapshot import SnapshotInput
from app.services.catalog import get_active_catalog
from app.services.device_ingest import submit

router = APIRouter(prefix="/client", tags=["client"])


class IOSUpload(SQLModel):
    """旧版 iOS 三段式报告，可选传入稳定的本次提交编号。"""

    model_config = ConfigDict(extra="forbid")
    imei: str
    content: dict
    report: Report
    revision_id: Optional[UUID] = None


class DesktopUpload(SQLModel):
    """仅接受激活协议的业务部分，顶层 Wi-Fi 配置不进入存储。"""

    model_config = ConfigDict(extra="forbid")
    schema_version: int
    event_id: UUID
    captured_at: str
    device_info: dict
    device_snapshot: Optional[dict] = None
    extensions: dict = Field(default_factory=dict)
    wifi: Optional[dict] = Field(default=None, exclude=True)


@router.post("/desktop")
async def desktop(body: DesktopUpload, request: Request, session: SessionDep):
    """保留桌面队列原始事件号和成功确认格式。"""
    source = "desktop"
    request.state.auth_source = source
    data = body.model_dump(mode="json", exclude_none=True)
    data.update(source=source, event_type="device_read" if body.device_snapshot is not None else "activation")
    data["extensions"] = {key: value for key, value in body.extensions.items()
                          if key in ("OEM", "MDM", "iCloud")}
    catalog = await get_active_catalog(request.app.state, session)
    result, = await submit(session, SnapshotInput, [data], source, catalog)
    if result["status"] >= 400:
        raise HTTPException(result["status"], result["error"])
    return {"state": "success", "data": {**result, "accepted": True}}


@router.post("/ios")
async def ios(body: IOSUpload, request: Request, response: Response, session: SessionDep):
    """用报告编号分组，按实际内容区分重测版本，避免重新序列化制造重复历史。"""
    source = "ios"
    request.state.auth_source = source
    report_id = body.report.report_id
    if not report_id:
        raise HTTPException(422, "缺少 report_id")
    data = body.model_dump(mode="json", exclude_unset=True, exclude={"revision_id"})
    if not data["imei"]:
        del data["imei"]
    if body.revision_id:
        revision = str(body.revision_id)
    else:
        stable = {**data, "report": {k: v for k, v in data["report"].items() if k != "completed_at"}}
        revision = json.dumps(stable, sort_keys=True, ensure_ascii=False)
    event_id = uuid5(report_id, f"{source}:{revision}")
    data.update(schema_version=1, source=source, event_id=event_id, inspection_id=event_id)
    catalog = await get_active_catalog(request.app.state, session)
    result, = await submit(session, InspectionInput, [data], source, catalog, legacy_ios=True)
    response.status_code = result["status"]
    return result
