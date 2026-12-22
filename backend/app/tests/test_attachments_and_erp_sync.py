"""验证全量 POST RSA 加密、COS 附件、IMEI 生命周期、请求日志、报告下载及 ERP RSA+JWT 同步。"""

import json
import os
import time
import unittest
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

import httpx
from httpx import ASGITransport, AsyncClient
from pydantic import ValidationError

from app.core.config import MAX_ATTACHMENT_BODY, MAX_BODY, ServiceSettings, Settings
from app.core.rsa_crypto import RsaKeyManager, encrypt_hybrid_envelope, encrypt_rsa_chunked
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
    """验证腾讯云 COS 与 ERP 配置完整性以及大小常量。"""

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
    """针对隔离 PostgreSQL 测试库验证 RSA POST、附件、控制台登录、请求日志和 ERP JWT 同步。"""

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
            ERP_BASE_URL="https://erp.example.test",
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
        rsa_resp = await self.client.get("utils/rsa/public")
        self.assertEqual(rsa_resp.status_code, 200)
        self.public_pem = rsa_resp.json()["data"]["rsa_public"]

    def encrypt_json(self, payload: dict) -> dict:
        raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        return {"data": encrypt_rsa_chunked(self.public_pem, raw)}

    def encrypt_hybrid(self, payload: dict) -> dict:
        raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        return encrypt_hybrid_envelope(self.public_pem, raw)

    async def test_plaintext_post_rejected_and_hybrid_accepted(self):
        """禁止任何明文 POST；验证混合加密信封和时间戳校验。"""
        plain_resp = await self.client.post(
            "devices/resolve",
            json={"imei": self.imei},
            headers={"Authorization": "Bearer " + TOKENS["reader"]},
        )
        self.assertEqual(plain_resp.status_code, 400)
        self.assertEqual(plain_resp.json()["error"], "encryption_required")

        hybrid_resp = await self.client.post(
            "devices/resolve",
            json=self.encrypt_hybrid({"imei": self.imei, "timestamp": int(time.time() * 1000)}),
            headers={"Authorization": "Bearer " + TOKENS["reader"]},
        )
        self.assertEqual(hybrid_resp.status_code, 200)
        self.assertIsNone(hybrid_resp.json())

    async def test_attachment_lifecycle_download_and_logs(self):
        """验证附件加密元数据上传 COS、设备列表 DESC、报告下载及请求审计日志。"""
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
            "timestamp": int(time.time() * 1000),
        }
        insp_resp = await self.client.post(
            "client/ios",
            json=self.encrypt_json(ios_payload),
            headers={"Authorization": "Bearer " + TOKENS["ios"]},
        )
        self.assertEqual(insp_resp.status_code, 201, insp_resp.text)
        insp_data = insp_resp.json()
        device_uuid = insp_data["device_id"]
        inspection_uuid = insp_data["inspection_id"]

        att_id = str(uuid4())
        image_bytes = b"\xff\xd8\xff\xe0fake-jpeg-payload"
        att_meta = {
            "imei": self.imei,
            "inspection_id": inspection_uuid,
            "attachment_id": att_id,
            "category": "camera_sample",
            "captured_at": "2025-02-01T10:05:00Z",
            "metadata": {"lens": "wide", "label": "normal"},
        }
        enc_meta = encrypt_rsa_chunked(
            self.public_pem, json.dumps(att_meta, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        )
        upload_resp = await self.client.post(
            "attachments",
            data={"data": enc_meta},
            files={"file": ("sample.jpg", image_bytes, "image/jpeg")},
            headers={"Authorization": "Bearer " + TOKENS["ios"]},
        )
        self.assertEqual(upload_resp.status_code, 201, upload_resp.text)
        att = upload_resp.json()
        self.assertFalse(att["duplicate"])
        self.assertEqual(att["device_id"], device_uuid)
        self.assertEqual(att["inspection_id"], inspection_uuid)
        self.assertIn(att["object_key"], self.cos.objects)

        # 重放 200 / 冲突 409
        replay = await self.client.post(
            "attachments",
            data={"data": enc_meta},
            files={"file": ("sample.jpg", image_bytes, "image/jpeg")},
            headers={"Authorization": "Bearer " + TOKENS["ios"]},
        )
        self.assertEqual(replay.status_code, 200)
        self.assertTrue(replay.json()["duplicate"])

        conflict = await self.client.post(
            "attachments",
            data={"data": enc_meta},
            files={"file": ("sample.jpg", b"different-bytes", "image/jpeg")},
            headers={"Authorization": "Bearer " + TOKENS["ios"]},
        )
        self.assertEqual(conflict.status_code, 409)

        # 设备列表（按创建时间 DESC）
        list_resp = await self.client.get(f"devices?q={self.imei}")
        self.assertEqual(list_resp.status_code, 200)
        items = list_resp.json()["items"]
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]["uuid"], device_uuid)
        self.assertEqual(items[0]["attachments_count"], 1)
        self.assertEqual(items[0]["erp_sync_status"], "pending")

        # 下载质检报告 JSON
        dl = await self.client.get(f"inspections/{inspection_uuid}/download")
        self.assertEqual(dl.status_code, 200)
        self.assertIn("attachment; filename=", dl.headers.get("content-disposition", ""))
        bundle = dl.json()
        self.assertEqual(bundle["device"]["imei"], self.imei)
        self.assertEqual(bundle["inspection"]["uuid"], inspection_uuid)

        # 请求审计日志能查到刚才按 IMEI 关联的请求
        logs = await self.client.get(f"operations/request-logs?imei={self.imei}")
        self.assertEqual(logs.status_code, 200)
        log_paths = [row["path"] for row in logs.json()["items"]]
        self.assertIn("/api/v1/client/ios", log_paths)
        self.assertIn("/api/v1/attachments", log_paths)

        # 软删除附件
        self.assertEqual((await self.client.delete(f"attachments/{att_id}")).status_code, 204)
        self.assertEqual((await self.client.get(f"attachments/{att_id}")).status_code, 404)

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

    async def test_erp_rsa_jwt_sync_and_console_login(self):
        """验证 ERP 用户名/密码 RSA+JWT 登录、401 自动刷新以及内部控制台 JWT 登录。"""
        erp_rsa = RsaKeyManager()
        login_calls = 0
        report_calls = 0
        received: list[dict] = []

        def erp_handler(request: httpx.Request) -> httpx.Response:
            nonlocal login_calls, report_calls
            if request.url.path == "/api/v1/utils/rsa/public":
                return httpx.Response(200, json={"code": 200, "state": "success", "data": {"rsa_public": erp_rsa.public_key_pem}})
            if request.url.path == "/api/v1/user/login":
                login_calls += 1
                body = json.loads(request.content.decode())
                plain = json.loads(erp_rsa.decrypt_chunked(body["data"]).decode())
                if plain.get("username") == "admin" and plain.get("password") == "secret123":
                    return httpx.Response(200, json={
                        "code": 200,
                        "state": "success",
                        "data": {"access_token": f"erp-jwt-{login_calls}", "expire": 3600, "name": "Admin", "login": "admin"},
                    })
                return httpx.Response(200, json={"code": 401, "state": "error", "message": "用户名或密码错误"})
            if request.url.path == "/api/v1/giggle/check/report":
                auth = request.headers.get("Authorization", "")
                payload = json.loads(request.content.decode())
                received.append(payload)
                if payload.get("imei") == self.imei:
                    report_calls += 1
                    # 模拟第一次携带过期 JWT 返回业务 401，验证自动重新登录并重试成功
                    if report_calls == 1 and auth == "Bearer erp-jwt-1":
                        return httpx.Response(200, json={"code": 200, "state": "error", "message": "access token 异常<Signature has expired.>，认证失败"})
                return httpx.Response(200, json={"code": 200, "state": "success"})
            return httpx.Response(404)

        mock_http = httpx.AsyncClient(transport=httpx.MockTransport(erp_handler))
        try:
            # 1) 验证内部控制台登录（加密提交 ERP 用户名密码，返回控制台 JWT）
            app.state.erp_http_client = mock_http
            login_resp = await self.client.post(
                "auth/login",
                json=self.encrypt_json({"username": "admin", "password": "secret123", "timestamp": int(time.time() * 1000)}),
                headers={},
            )
            self.assertEqual(login_resp.status_code, 200, login_resp.text)
            console_jwt = login_resp.json()["access_token"]

            me = await self.client.get("auth/me", headers={"Authorization": f"Bearer {console_jwt}"})
            self.assertEqual(me.status_code, 200)
            self.assertEqual(me.json()["username"], "admin")

            # 2) 上传质检报告并用 ERP RSA+JWT 同步（含过期自动刷新）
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
                "client/ios",
                json=self.encrypt_json(ios_payload),
                headers={"Authorization": "Bearer " + TOKENS["ios"]},
            )
            self.assertEqual(resp.status_code, 201)
            inspection_uuid = resp.json()["inspection_id"]

            erp_settings = ServiceSettings(
                _env_file=None,
                POSTGRES_SERVER=app.state.settings.POSTGRES_SERVER,
                POSTGRES_PORT=app.state.settings.POSTGRES_PORT,
                POSTGRES_USER=app.state.settings.POSTGRES_USER,
                POSTGRES_PASSWORD=app.state.settings.POSTGRES_PASSWORD,
                POSTGRES_DB=app.state.settings.POSTGRES_DB,
                ERP_BASE_URL="https://erp.example.test",
                ERP_USERNAME="admin",
                ERP_PASSWORD="secret123",
            )
            login_calls = 0  # 重置计数器，验证同步侧登录 + 401 刷新
            async with app.state.sessions() as session:
                synced = await drain_erp_sync(session, erp_settings, client=mock_http)
                self.assertGreaterEqual(synced, 1)

            self.assertGreaterEqual(login_calls, 2)
            detail = (await self.client.get(
                f"inspections/{inspection_uuid}",
                headers={"Authorization": f"Bearer {console_jwt}"},
            )).json()
            self.assertEqual(detail["erp_sync"]["status"], "synced")

            matched = [item for item in received if item.get("imei") == self.imei]
            self.assertTrue(matched)
            self.assertEqual(set(matched[-1].keys()), {"imei", "content", "report"})
            self.assertEqual(MAX_ATTEMPTS, 8)
        finally:
            app.state.erp_http_client = None
            await mock_http.aclose()
