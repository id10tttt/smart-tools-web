"""验证 COS 附件模块、IMEI/SN 生命周期查询、10MB/50MB 限制及 ERP 质检报告同步。"""

import json
import os
import unittest
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

import httpx
from httpx import ASGITransport, AsyncClient
from pydantic import ValidationError

from app.core.config import MAX_ATTACHMENT_BODY, MAX_BODY, ServiceSettings, Settings
from app.main import app
from app.models import Base
from app.services.erp_sync import MAX_ATTEMPTS, drain_erp_sync

TOKENS = {name: uuid4().hex for name in ("desktop", "ios", "reader")}


class FakeCosStorage:
    """内存模拟腾讯云 COS，验证流式上传、预签名下载和补偿删除。"""

    def __init__(self, bucket: str = "smart-test-1250000000", prefix: str = "attachments"):
        self.bucket = bucket
        self.prefix = prefix
        self.objects: dict[str, tuple[bytes, str]] = {}

    async def upload_file(self, object_key: str, file_path: Path, content_type: str) -> None:
        self.objects[object_key] = (file_path.read_bytes(), content_type)

    def presign_get_url(self, object_key: str, expires: int | None = None) -> str:
        return f"https://{self.bucket}.cos.ap-guangzhou.myqcloud.com/{object_key}?sign=fake"

    async def delete_object(self, object_key: str) -> None:
        self.objects.pop(object_key, None)


class CosSettingsTest(unittest.TestCase):
    """验证腾讯云 COS 配置完整性与大小常量。"""

    def test_partial_cos_config_rejected(self):
        with patch.dict(os.environ, {}, clear=True):
            with self.assertRaises(ValidationError):
                Settings(
                    _env_file=None,
                    POSTGRES_PASSWORD=uuid4().hex,
                    DESKTOP_API_TOKEN=TOKENS["desktop"],
                    IOS_API_TOKEN=TOKENS["ios"],
                    READER_API_TOKEN=TOKENS["reader"],
                    COS_SECRET_ID="AKIDtest",
                    COS_BUCKET="demo-1250000000",
                )

    def test_size_limits(self):
        self.assertEqual(MAX_BODY, 10 * 1024 * 1024)
        self.assertEqual(MAX_ATTACHMENT_BODY, 52 * 1024 * 1024)


class AttachmentAndErpSyncTest(unittest.IsolatedAsyncioTestCase):
    """针对隔离 PostgreSQL 测试库验证附件、生命周期和 ERP 单向同步。"""

    async def asyncSetUp(self):
        database = os.environ["POSTGRES_TEST_DB"]
        if not database.endswith("_test"):
            raise RuntimeError("需要独立的 *_test 数据库")
        self.enterContext(patch.dict(
            os.environ,
            POSTGRES_DB=database,
            DESKTOP_API_TOKEN=TOKENS["desktop"],
            IOS_API_TOKEN=TOKENS["ios"],
            READER_API_TOKEN=TOKENS["reader"],
            READ_LIMIT_PER_MINUTE="0",
        ))
        await self.enterAsyncContext(app.router.lifespan_context(app))
        self.cos = FakeCosStorage()
        app.state.cos = self.cos
        async with app.state.sessions().bind.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        self.client = await self.enterAsyncContext(AsyncClient(
            transport=ASGITransport(app=app),
            base_url="http://test/api/v1/",
            headers={"Authorization": "Bearer " + TOKENS["reader"]},
        ))
        self.sn = uuid4().hex[:12].upper()
        self.imei = str(uuid4().int)[:15]

    async def test_attachment_lifecycle_and_idempotency(self):
        """验证附件上传 COS、幂等重放、冲突拒绝、生命周期串联及软删除。"""
        report_id = str(uuid4())
        ios_payload = {
            "imei": self.imei,
            "content": {"SerialNumber": self.sn, "IMEI": self.imei},
            "report": {
                "report_id": report_id,
                "completed_at": "2025-02-01T10:00:00Z",
                "grade": "A",
                "tests": {"camera": {"status": "pass"}},
            },
        }
        insp_resp = await self.client.post(
            "client/ios", json=ios_payload, headers={"Authorization": "Bearer " + TOKENS["ios"]}
        )
        self.assertEqual(insp_resp.status_code, 201, insp_resp.text)
        insp_data = insp_resp.json()
        device_uuid = insp_data["device_id"]
        inspection_uuid = insp_data["inspection_id"]

        att_id = str(uuid4())
        image_bytes = b"\xff\xd8\xff\xe0fake-jpeg-payload"
        form = {
            "imei": self.imei,
            "inspection_id": inspection_uuid,
            "attachment_id": att_id,
            "category": "camera_sample",
            "captured_at": "2025-02-01T10:05:00Z",
            "metadata": json.dumps({"lens": "wide", "label": "normal"}),
        }
        upload_resp = await self.client.post(
            "attachments",
            data=form,
            files={"file": ("sample.jpg", image_bytes, "image/jpeg")},
            headers={"Authorization": "Bearer " + TOKENS["ios"]},
        )
        self.assertEqual(upload_resp.status_code, 201, upload_resp.text)
        att = upload_resp.json()
        self.assertFalse(att["duplicate"])
        self.assertEqual(att["device_id"], device_uuid)
        self.assertEqual(att["inspection_id"], inspection_uuid)
        self.assertEqual(att["imei"], self.imei)
        self.assertIn(att["object_key"], self.cos.objects)
        self.assertEqual(self.cos.objects[att["object_key"]][0], image_bytes)

        # 相同 attachment_id + 相同内容重放返回 200
        replay = await self.client.post(
            "attachments",
            data=form,
            files={"file": ("sample.jpg", image_bytes, "image/jpeg")},
            headers={"Authorization": "Bearer " + TOKENS["ios"]},
        )
        self.assertEqual(replay.status_code, 200)
        self.assertTrue(replay.json()["duplicate"])

        # 相同 attachment_id + 不同内容返回 409
        conflict = await self.client.post(
            "attachments",
            data=form,
            files={"file": ("sample.jpg", b"different-bytes", "image/jpeg")},
            headers={"Authorization": "Bearer " + TOKENS["ios"]},
        )
        self.assertEqual(conflict.status_code, 409)

        # 查询详情并签发 COS 预签名链接
        detail = await self.client.get(f"attachments/{att_id}?include_url=true")
        self.assertEqual(detail.status_code, 200)
        self.assertIn("sign=fake", detail.json()["download_url"])

        # 按 IMEI 直接查询设备主档与完整生命周期
        by_imei = await self.client.get(f"devices?imei={self.imei}")
        self.assertEqual(by_imei.status_code, 200)
        self.assertEqual(by_imei.json()["uuid"], device_uuid)

        lifecycle = await self.client.get(f"devices/lifecycle?imei={self.imei}")
        self.assertEqual(lifecycle.status_code, 200, lifecycle.text)
        life_data = lifecycle.json()
        self.assertEqual(life_data["device"]["uuid"], device_uuid)
        self.assertEqual(life_data["summary"]["inspections_count"], 1)
        self.assertEqual(life_data["summary"]["attachments_count"], 1)
        kinds = {item["kind"] for item in life_data["timeline"]["items"]}
        self.assertTrue({"snapshot", "inspection", "attachment"}.issubset(kinds))

        # 按质检报告查询附件
        insp_atts = await self.client.get(f"inspections/{inspection_uuid}/attachments?include_url=true")
        self.assertEqual(insp_atts.status_code, 200)
        self.assertEqual(len(insp_atts.json()["items"]), 1)

        # 软删除后从详情、列表与生命周期隐藏
        deleted = await self.client.delete(f"attachments/{att_id}")
        self.assertEqual(deleted.status_code, 204)
        self.assertEqual((await self.client.get(f"attachments/{att_id}")).status_code, 404)
        life_after = (await self.client.get(f"devices/lifecycle?sn={self.sn}")).json()
        self.assertEqual(life_after["summary"]["attachments_count"], 0)
        self.assertNotIn("attachment", {item["kind"] for item in life_after["timeline"]["items"]})

    async def test_body_size_limits(self):
        """验证 JSON 10MB 限制与附件 50MB 限制。"""
        too_large_json = await self.client.post(
            "devices/resolve",
            content=b"{}",
            headers={
                "Authorization": "Bearer " + TOKENS["reader"],
                "Content-Type": "application/json",
                "Content-Length": str(MAX_BODY + 1),
            },
        )
        self.assertEqual(too_large_json.status_code, 413)

        too_large_att = await self.client.post(
            "attachments",
            content=b"x",
            headers={
                "Authorization": "Bearer " + TOKENS["ios"],
                "Content-Length": str(MAX_ATTACHMENT_BODY + 1),
            },
        )
        self.assertEqual(too_large_att.status_code, 413)

    async def test_erp_report_sync_format_retry_and_manual_requeue(self):
        """验证 ERP 同步仅推质检报告且报文保持 imei/content/report 三段式一致。"""
        ios_payload = {
            "imei": self.imei,
            "content": {"SerialNumber": self.sn, "ProductType": "iPhone15,2"},
            "report": {
                "report_id": str(uuid4()),
                "completed_at": "2025-02-02T12:00:00Z",
                "grade": "B",
                "tests": {"display": {"status": "pass"}},
            },
        }
        resp = await self.client.post(
            "client/ios", json=ios_payload, headers={"Authorization": "Bearer " + TOKENS["ios"]}
        )
        self.assertEqual(resp.status_code, 201)
        inspection_uuid = resp.json()["inspection_id"]

        # 未配置 ERP_REPORT_URL 时保持 pending 不外发
        disabled_settings = ServiceSettings(
            _env_file=None,
            POSTGRES_SERVER=app.state.settings.POSTGRES_SERVER,
            POSTGRES_PORT=app.state.settings.POSTGRES_PORT,
            POSTGRES_USER=app.state.settings.POSTGRES_USER,
            POSTGRES_PASSWORD=app.state.settings.POSTGRES_PASSWORD,
            POSTGRES_DB=app.state.settings.POSTGRES_DB,
            ERP_REPORT_URL=None,
        )
        async with app.state.sessions() as session:
            self.assertEqual(await drain_erp_sync(session, disabled_settings), 0)

        # 模拟 ERP 对当前 IMEI 首次失败 502，随后手动重试成功 200
        received: list[dict] = []
        target_calls = 0

        def handler(request: httpx.Request) -> httpx.Response:
            nonlocal target_calls
            body = json.loads(request.content.decode())
            received.append(body)
            if body.get("imei") == self.imei:
                target_calls += 1
                return httpx.Response(502 if target_calls == 1 else 200, json={"state": "ok"})
            return httpx.Response(200, json={"state": "ok"})

        enabled_settings = ServiceSettings(
            _env_file=None,
            POSTGRES_SERVER=app.state.settings.POSTGRES_SERVER,
            POSTGRES_PORT=app.state.settings.POSTGRES_PORT,
            POSTGRES_USER=app.state.settings.POSTGRES_USER,
            POSTGRES_PASSWORD=app.state.settings.POSTGRES_PASSWORD,
            POSTGRES_DB=app.state.settings.POSTGRES_DB,
            ERP_REPORT_URL="https://erp.example.test/api/v1/giggle/check/report",
            ERP_API_TOKEN="erp-secret-token",
        )
        mock_transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=mock_transport) as mock_http:
            async with app.state.sessions() as session:
                await drain_erp_sync(session, enabled_settings, client=mock_http)

            detail_failed = (await self.client.get(f"inspections/{inspection_uuid}")).json()
            self.assertEqual(detail_failed["erp_sync"]["status"], "pending")
            self.assertEqual(detail_failed["erp_sync"]["http_status"], 502)

            # 运维查看同步队列并手动重置立即重推
            overview = (await self.client.get("operations/erp-sync?status=pending")).json()
            self.assertTrue(any(item["inspection_id"] == inspection_uuid for item in overview["items"]))

            retry_resp = await self.client.post(f"operations/erp-sync/{inspection_uuid}/retry")
            self.assertEqual(retry_resp.status_code, 200)
            self.assertTrue(retry_resp.json()["requeued"])

            async with app.state.sessions() as session:
                self.assertGreaterEqual(await drain_erp_sync(session, enabled_settings, client=mock_http), 1)

        detail_synced = (await self.client.get(f"inspections/{inspection_uuid}")).json()
        self.assertEqual(detail_synced["erp_sync"]["status"], "synced")
        self.assertEqual(detail_synced["erp_sync"]["http_status"], 200)

        # 校验发给 ERP 的三段式 JSON 结构与原 iOS 格式一致
        matched = [item for item in received if item.get("imei") == self.imei]
        self.assertTrue(matched)
        self.assertEqual(set(matched[-1].keys()), {"imei", "content", "report"})
        self.assertEqual(matched[-1]["content"], ios_payload["content"])
        self.assertEqual(matched[-1]["report"]["grade"], "B")
        self.assertEqual(MAX_ATTEMPTS, 8)
