"""仅针对隔离 PostgreSQL 测试库验证真实 HTTP 和数据库行为。"""

import asyncio
import hashlib
import json
import os
import unittest
from unittest.mock import patch
from datetime import UTC, datetime, timedelta
from uuid import uuid4

from httpx import ASGITransport, AsyncClient
from sqlalchemy import func, select
from pydantic import ValidationError

from app.core.config import Settings
from app.core.rsa_crypto import encrypt_rsa_chunked
from app.main import app
from app.models import Base, OutboxEvent
from app.services.catalog import load_catalog
from app.services.outbox import claim, drain, process

TOKENS = {name: uuid4().hex for name in ("desktop", "ios", "reader")}
CATALOG = {"version": "test", "models": {"demo": {
    "colors": {"1": "Black"},
    "storage": {"128000000000": {"sku": "DEMO 128", "storage_label": "128 GB"}},
}}}


def snapshot(sn, hour=10, **fields):
    """构造可离线重放的采集事件。"""
    return {"event_id": str(uuid4()), "source": "desktop", "schema_version": 1,
            "captured_at": f"2025-01-01T{hour:02}:00:00Z", "event_type": "device_read",
            "device_info": {"SerialNumber": sn, **fields}}


def inspection(sn, **fields):
    """构造独立完成质检，包含无明确结论的已检查项。"""
    return {"event_id": str(uuid4()), "source": "ios", "schema_version": 1,
            "inspection_id": str(uuid4()), "serial_number": sn,
            "report": {"completed_at": "2025-01-01T15:00:00Z", "grade": "B",
                       "tests": {"camera": {"status": "fail"}, "nfc": {"inspected": True}}},
            **fields}


class SettingsTest(unittest.TestCase):
    """保证错误配置在应用启动前被拒绝。"""

    def test_invalid_credentials(self):
        """缺少令牌或复用只读令牌时不允许启动，错误中不泄露凭据。"""
        with patch.dict(os.environ, {}, clear=True):
            fields = {"POSTGRES_PASSWORD": uuid4().hex, "READER_API_TOKEN": TOKENS["reader"],
                      "DESKTOP_API_TOKEN": TOKENS["desktop"]}
            for value in (None, TOKENS["reader"], "short"):
                if value:
                    fields["IOS_API_TOKEN"] = value
                with self.assertRaises(ValidationError) as error:
                    Settings(_env_file=None, **fields)
                self.assertNotIn(TOKENS["reader"], str(error.exception))
                self.assertNotIn(fields["POSTGRES_PASSWORD"], str(error.exception))


class ApiTest(unittest.IsolatedAsyncioTestCase):
    """使用独立设备标识验证批处理、重传、乱序与权限。"""

    async def asyncSetUp(self):
        """只允许在显式指定的测试库创建测试表，不删除已有数据。"""
        database = os.environ["POSTGRES_TEST_DB"]
        if not database.endswith("_test"):
            raise RuntimeError("需要独立的 *_test 数据库")
        self.enterContext(patch.dict(
            os.environ, POSTGRES_DB=database, DESKTOP_API_TOKEN=TOKENS["desktop"],
            IOS_API_TOKEN=TOKENS["ios"], READER_API_TOKEN=TOKENS["reader"],
            SMART_CATALOG=json.dumps(CATALOG), READ_LIMIT_PER_MINUTE="0",
        ))
        await self.enterAsyncContext(app.router.lifespan_context(app))
        async with app.state.sessions().bind.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        self.client = await self.enterAsyncContext(AsyncClient(
            transport=ASGITransport(app=app), base_url="http://test/api/v1/",
            headers={"Authorization": "Bearer " + TOKENS["reader"]}))
        self.sn = uuid4().hex[:12].upper()
        self.imei = str(uuid4().int)[:15]
        rsa_resp = await self.client.get("utils/rsa/public")
        self.assertEqual(rsa_resp.status_code, 200)
        self.public_pem = rsa_resp.json()["data"]["rsa_public"]

    def encrypt_body(self, data):
        raw = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        return {"data": encrypt_rsa_chunked(self.public_pem, raw)}

    async def post(self, path, data, role="desktop", status=201):
        """以指定来源加密提交请求并验证 HTTP 状态。"""
        response = await self.client.post(
            path, json=self.encrypt_body(data), headers={"Authorization": "Bearer " + TOKENS[role]}
        )
        self.assertEqual(response.status_code, status, response.text)
        return response.json()

    async def test_desktop_and_catalog(self):
        """验证 ERP 字典格式与桌面激活确认，凭据和主机信息不入历史。"""
        catalog = {"schema_version": 1, "models": [{"device_sku": "demo", "marketing_name": "Demo"}],
                   "products": [{"device_sku": "demo", "storage": "128000000000", "sku": "X 128"}],
                   "colors": [{"device_sku": "demo", "color_code": "AA", "color": "Blue"}]}
        raw = json.dumps(catalog, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
        catalog["version"] = hashlib.sha256(raw.encode()).hexdigest()
        app.state.catalog = load_catalog({"state": "success", "data": catalog})
        data = snapshot(self.sn, ProductType="demo", DeviceEnclosureColor="aa", TotalDiskCapacity=128000000000)
        del data["event_type"]
        del data["source"]
        data.update(wifi={"ssid": "private", "password": "secret"},
                    extensions={"computer": {"user": "private"}, "MDM": {"Status": "ok"}})
        result = (await self.post("client/desktop", data, status=200))["data"]
        self.assertTrue(result["accepted"])
        self.assertEqual(result["event_id"], data["event_id"])
        detail = (await self.client.get("device-snapshots/" + result["snapshot_id"])).json()
        self.assertNotIn("wifi", detail["payload"])
        self.assertNotIn("computer", detail["payload"]["extensions"])
        self.assertEqual(detail["mapped_attributes"]["sku"], "X 128")
        self.assertEqual(detail["mapped_attributes"]["color"], "Blue")
        catalog["version"] = "bad"
        with self.assertRaises(ValueError):
            load_catalog(catalog)

    async def test_computer_sn_and_credential_filter(self):
        """电脑以 SN 建档，Wi-Fi 测试项内嵌凭据也必须拒绝。"""
        info = {"DeviceClass": "Mac", "ProductType": "MacBookPro18,1", "SerialNumber": self.sn}
        upload = {"schema_version": 1, "event_id": str(uuid4()), "captured_at": "2025-01-01T00:00:00Z",
                  "device_info": info, "device_snapshot": info}
        saved = (await self.post("client/desktop", upload, status=200))["data"]
        current = await self.post("devices/resolve", {"serial_number": self.sn, "device_class": "Mac"},
                                  "reader", 200)
        self.assertEqual(saved["device_id"], current["uuid"])
        self.assertIsNone(current["imei"])
        report = {"report_id": str(uuid4()), "completed_at": "2025-01-01T10:00:00Z",
                  "tests": {"wifi": {"status": "pass", "password": "blocked"}}}
        invalid = {"imei": self.imei, "content": {}, "report": report}
        await self.post("client/ios", invalid, "ios", 422)
        self.assertIsNone(await self.post("devices/resolve", {"imei": self.imei}, "reader", 200))

    async def test_ios_revision_and_worker(self):
        """同报告重复序列化不复制历史，重测版本分开保留，任务重投不重复明细。"""
        report = {"report_id": str(uuid4()), "completed_at": "2025-01-01T10:00:00Z",
                  "wifi": "skip", "tests": {"wifi": {"status": "skip", "title": "Wi-Fi"}},
                  "grading_items": [{"key": "body", "inspected": True, "defect_ids": [{"id": 17, "name": "划伤"}]}]}
        body = {"imei": self.imei, "content": {"SerialNumber": self.sn}, "report": report}
        saved = await self.post("client/ios", body, "ios")
        self.assertEqual(saved["snapshot_status"], "linked")
        report["completed_at"] = "2025-01-01T11:00:00Z"
        duplicate = await self.post("client/ios", body, "ios", 200)
        self.assertEqual(duplicate["inspection_id"], saved["inspection_id"])
        report["tests"]["wifi"]["status"] = "pass"
        revised = await self.post("client/ios", body, "ios")
        self.assertNotEqual(revised["inspection_id"], saved["inspection_id"])
        async with app.state.sessions() as session:
            while await drain(session):
                pass
            self.assertEqual(await drain(session), 0)
        detail = (await self.client.get("inspections/" + saved["inspection_id"])).json()
        self.assertEqual(detail["defect_ids"], [17])
        self.assertEqual(detail["items_status"], "done")
        self.assertEqual(detail["counts"], {"skipped": 1, "unknown": 1})
        self.assertEqual(len(detail["items"]), 2)
        self.assertEqual(detail["items"][1]["details"]["defect_ids"][0]["name"], "划伤")

    async def test_recover_lease(self):
        """重领过期任务后，旧消费者不能确认新租约，异常任务保留重试信息。"""
        async with app.state.sessions() as session:
            while await drain(session):
                pass
            async with session.begin():
                job = OutboxEvent(event_type="test.invalid", aggregate_id=uuid4().int >> 66, revision=1)
                session.add(job)
            first = await claim(session)
            self.assertEqual(await claim(session), [])
            async with session.begin():
                job.lease_until = datetime.now(UTC) - timedelta(seconds=1)
            second = await claim(session)
            self.assertEqual(await process(session, first), 0)
            self.assertEqual(job.status, "running")
            self.assertEqual(await process(session, second), 0)
            self.assertEqual(job.status, "pending")
            self.assertEqual(job.last_error, "ValueError")
            async with session.begin():
                job.retry_count = 7
                job.next_retry_at = datetime.now(UTC) - timedelta(seconds=1)
            await drain(session)
            self.assertEqual(job.status, "failed")
            backlog = (await self.client.get("operations/backlog")).json()
            self.assertTrue(any(row["status"] == "failed" and row["count"] for row in backlog))

    async def test_timeline_and_comparison(self):
        """补传重排相邻读数，缺失不算变化，跨设备对比被拒绝。"""
        first = await self.post("device-snapshots", snapshot(self.sn, 8, BatterySerial="A"))
        last = await self.post("device-snapshots", snapshot(self.sn, 12, BatterySerial="C"))
        partial = await self.post("device-snapshots", snapshot(self.sn, 11, CycleCount=3))
        await self.post("device-snapshots", snapshot(self.sn, 10, BatterySerial="B"))
        check = await self.post("inspections", inspection(self.sn), "ios")
        self.assertEqual(check["snapshot_status"], "missing_snapshot")
        path = "devices/" + first["device_id"]
        changes = (await self.client.get(path + "/component-changes")).json()["items"]
        self.assertEqual([row["details"]["old_value"] for row in changes], ["B", "A"])
        page = (await self.client.get(path + "/timeline?limit=2")).json()
        rest = (await self.client.get(path + "/timeline", params={"cursor": page["next_cursor"]})).json()
        self.assertEqual(len(page["items"] + rest["items"]), 7)
        pair = {"previous": first["snapshot_id"], "current": partial["snapshot_id"]}
        comparison = await self.post("device-snapshots/compare", pair, "reader", 200)
        fields = {item["field"]: item["status"] for item in comparison["items"]}
        self.assertEqual(fields["battery_serial_number"], "missing")
        pair["current"] = last["snapshot_id"]
        comparison = await self.post("device-snapshots/compare", pair, "reader", 200)
        self.assertIn("changed", [item["status"] for item in comparison["items"]])
        other = await self.post("device-snapshots", snapshot("OTHER" + self.sn))
        pair["current"] = other["snapshot_id"]
        await self.post("device-snapshots/compare", pair, "reader", 409)

    async def test_route_permissions(self):
        """只读令牌不能写入，采集方也不能读取原始快照。"""
        event = snapshot(self.sn)
        await self.post("device-snapshots", event, "reader", 403)
        self.assertIsNone(await self.post("devices/resolve", {"serial_number": self.sn}, "reader", 200))
        saved = await self.post("device-snapshots", event)
        path = "device-snapshots/" + saved["snapshot_id"]
        denied = await self.client.get(path, headers={"Authorization": "Bearer " + TOKENS["desktop"]})
        self.assertEqual(denied.status_code, 403)
        unauthenticated = await self.client.get(path, headers={"Authorization": ""})
        self.assertEqual(unauthenticated.status_code, 401)

    async def test_partial_and_late(self):
        """先有 SN 后补 IMEI，局部读数按字段时间更新，历史映射不漂移。"""
        first = snapshot(self.sn, ProductType="demo", ModelNumber="ABC12JA/A",
                         RegulatoryModelNumber="a1234", TotalDiskCapacity="128000000000",
                         DeviceEnclosureColor="1", BatteryCapacity=89, CycleCount=0)
        saved = await self.post("device-snapshots", first)
        await self.post("device-snapshots", snapshot(self.sn, 12, IMEI=self.imei, MDM={"Status": "new"}))
        late = await self.post("device-snapshots", snapshot(self.sn, 11, BatteryCapacity=88, MDM={"Status": "old"}))
        self.assertFalse(late["is_latest"])
        device = await self.post("devices/resolve", {"imei": self.imei}, "reader", 200)
        self.assertEqual(device["uuid"], saved["device_id"])
        self.assertEqual([device[k] for k in ("version", "regulatory_model", "sku", "color",
                         "battery_capacity", "cycle_count", "mdm_status")],
                         ["JA/A", "A1234", "DEMO 128", "Black", 88, 0, "new"])
        detail = (await self.client.get("device-snapshots/" + saved["snapshot_id"])).json()
        self.assertEqual(detail["mapped_attributes"]["battery_capacity"], 89)
        path = "devices/" + saved["device_id"] + "/snapshots"
        page = (await self.client.get(path, params={"limit": 2})).json()
        rest = (await self.client.get(path, params={"cursor": page["next_cursor"]})).json()
        self.assertEqual([row["uuid"] for row in rest["items"]], [saved["snapshot_id"]])

    async def test_concurrent_replay(self):
        """并发重试只生成一份历史和一个待处理事件。"""
        data = snapshot(self.sn, IMEI=self.imei)
        async with app.state.sessions() as session:
            before = await session.scalar(select(func.count()).select_from(OutboxEvent))
        encrypted = self.encrypt_body(data)
        responses = await asyncio.gather(*(self.client.post("device-snapshots", json=encrypted, headers={
            "Authorization": "Bearer " + TOKENS["desktop"]}) for _ in range(6)))
        self.assertEqual(sorted(r.status_code for r in responses), [200] * 5 + [201])
        self.assertEqual(len({r.json()["snapshot_id"] for r in responses}), 1)
        async with app.state.sessions() as session:
            self.assertEqual(await session.scalar(select(func.count()).select_from(OutboxEvent)), before + 1)
        data["device_info"]["BatteryCapacity"] = 77
        await self.post("device-snapshots", data, status=409)

    async def test_batch(self):
        """批内重复、身份冲突和无效项均保留原位置。"""
        first = snapshot(self.sn, IMEI=self.imei)
        other = snapshot("OTHER" + self.sn, IMEI=self.imei)
        rows = await self.post("device-snapshots/batch", [
            first, first, {}, other, snapshot(self.sn, 11)], status=200)
        self.assertEqual([i["status"] for i in rows["items"]], [201, 200, 422, 409, 201])
        key = {"serial_number": self.sn.lower()}
        found = await self.post("devices/batch-query", [key, {"serial_number": "OTHER" + self.sn}, key], "reader", 200)
        self.assertEqual(found[0], found[2])
        self.assertIsNone(found[1])

    async def test_late_snapshot(self):
        """质检先到时等待指定快照，不能关联另一台设备或最新读数。"""
        event = snapshot(self.sn)
        check = inspection(self.sn, snapshot_source="desktop", snapshot_event_id=event["event_id"])
        result = await self.post("inspections", check, "ios")
        self.assertEqual(result["processing_status"], "pending_snapshot")
        wrong = {**event, "device_info": {"SerialNumber": "BAD" + self.sn}}
        await self.post("device-snapshots", wrong, status=409)
        saved = await self.post("device-snapshots", event)
        await self.post("device-snapshots", snapshot(self.sn, 14))
        detail = (await self.client.get("inspections/" + check["inspection_id"])).json()
        self.assertEqual(detail["snapshot_id"], saved["snapshot_id"])
        self.assertEqual(detail["counts"], {"fail": 1, "unknown": 1})
        await self.post("inspections", check, "ios", 200)

    async def test_inline_snapshot_and_scope(self):
        """质检自带的读数同事务保存，受限来源不能读档或伪造来源。"""
        data = inspection(self.sn, content={"CycleCount": 6})
        await self.post("inspections", data, "desktop", 403)
        await self.post("devices/resolve", {"serial_number": self.sn}, status=403)
        await self.post("device-snapshots", snapshot(self.sn, wifi_password="exposed"), status=422)
        results = await self.post("inspections/batch", [data, data], "ios", 200)
        self.assertEqual([r["status"] for r in results["items"]], [201, 200])
        device_id = results["items"][0]["device_id"]
        current = (await self.client.get("devices/" + device_id)).json()
        self.assertEqual(current["cycle_count"], 6)
        self.assertEqual(current["latest_grade"], "B")
        items = (await self.client.get(f"devices/{device_id}/inspections")).json()["items"]
        self.assertEqual(len(items), 1)

    async def test_identity_and_mapping_conflicts(self):
        """双卡反查同一主档，冲突不能串档，换容量不能残留原 SKU。"""
        second = str(uuid4().int)[:15]
        saved = await self.post("device-snapshots", snapshot(
            self.sn, IMEI=self.imei, IMEI2=second, ProductType="demo",
            TotalDiskCapacity=128000000000, RegionInfo="JA/A", ModelNumber="ABC12LL/A"))
        profile = await self.post("devices/resolve", {"imei": second}, "reader", 200)
        self.assertEqual(profile["uuid"], saved["device_id"])
        self.assertEqual(profile["mapping_status"], "conflict")
        self.assertEqual(profile["version"], "JA/A")
        await self.post("device-snapshots", snapshot("ALT" + self.sn))
        await self.post("device-snapshots", snapshot("ALT" + self.sn, IMEI=second), status=409)
        await self.post("device-snapshots", snapshot(self.sn, 11, TotalDiskCapacity=256000000000))
        updated = (await self.client.get("devices/" + saved["device_id"])).json()
        self.assertIsNone(updated["sku"])
        self.assertEqual(updated["imei2"], second)

    async def test_reinspection_retains_first_report(self):
        """复检重置本次评级，旧报告和未评级的新报告可分别查询。"""
        first = inspection(self.sn)
        original = await self.post("inspections", first, "ios")
        second = inspection(self.sn)
        second["report"].pop("grade")
        second["report"]["completed_at"] = "2025-01-02T15:00:00Z"
        await self.post("inspections", second, "ios")
        old = (await self.client.get("inspections/" + first["inspection_id"])).json()
        device = (await self.client.get("devices/" + original["device_id"])).json()
        self.assertEqual(old["grade"], "B")
        self.assertIsNone(device["latest_grade"])
        await self.post("inspections", {**second, "event_id": str(uuid4())}, "ios", 409)
