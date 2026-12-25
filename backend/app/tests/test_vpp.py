"""Apple VPP v2 协议客户端、令牌热加载、事件解析与包快照校验单元测试。"""

from __future__ import annotations

import base64
from datetime import UTC, datetime, timedelta
import json
from pathlib import Path
import tempfile
import unittest

import httpx

from app.services.vpp_client import (
    AppleVppClient,
    TokenProvider,
    VppError,
    decode_content_token,
    extract_next_page,
    has_device_assignment,
    is_idempotent_failure,
    normalize_imei,
    normalize_serial,
    parse_event_status,
    redact_payload,
    validate_manifest_snapshot,
    validate_package_metadata,
)


def _make_token(org: str = "Giggle Tech", days_valid: int = 30, inner_token: str = "secret-inner-token") -> str:
    exp = (datetime.now(UTC) + timedelta(days=days_valid)).strftime("%Y-%m-%dT%H:%M:%S+0000")
    raw = json.dumps({"token": inner_token, "expDate": exp, "orgName": org}).encode("utf-8")
    return base64.b64encode(raw).decode("ascii")


class VppProtocolUnitTest(unittest.TestCase):
    """验证令牌解码、热加载、包快照与事件状态解析。"""

    def test_decode_token_and_hot_reload(self):
        tok1 = _make_token("Org A", days_valid=10)
        tok2 = _make_token("Org B", days_valid=20)
        info = decode_content_token(tok1)
        self.assertEqual(info.organization_name, "Org A")
        self.assertGreater(info.expires_at, datetime.now(UTC))

        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "test.vpptoken"
            path.write_text(tok1, encoding="utf-8")
            provider = TokenProvider(token_file=path)
            self.assertEqual(provider.get().organization_name, "Org A")

            # 续期替换文件后自动热加载
            path.write_text(tok2 + "\n", encoding="utf-8")
            self.assertEqual(provider.get().organization_name, "Org B")

        expired = _make_token("Expired Org", days_valid=-1)
        with self.assertRaises(VppError) as ctx:
            TokenProvider(content_token=expired).get()
        self.assertEqual(ctx.exception.error_code, "token_expired")

    def test_normalize_and_package_validation(self):
        self.assertEqual(normalize_serial(" ab12cd34ef "), "AB12CD34EF")
        with self.assertRaises(ValueError):
            normalize_serial("bad")

        self.assertEqual(normalize_imei("123456789012345"), "123456789012345")
        self.assertIsNone(normalize_imei(""))
        with self.assertRaises(ValueError):
            normalize_imei("12345")

        validate_package_metadata(None, "https://cdn.example.com/app/manifest.json", None)
        sha = "a" * 64
        ver, url, digest, bundle = validate_manifest_snapshot(
            {
                "manifest_url": "https://cdn.example.com/app/manifest.json",
                "adam_id": "123456789",
                "bundle_id": "com.giggle.check",
                "version": "2.1.0",
                "url": "https://cdn.example.com/app/giggle-2.1.0.ipa",
                "sha256": sha.upper(),
            },
            manifest_url="https://cdn.example.com/app/manifest.json",
            adam_id="123456789",
            bundle_id="com.giggle.check",
        )
        self.assertEqual((ver, digest, bundle), ("2.1.0", sha, "com.giggle.check"))
        self.assertTrue(url.endswith(".ipa"))

        with self.assertRaises(ValueError):
            validate_manifest_snapshot(
                {
                    "manifest_url": "https://cdn.example.com/app/manifest.json",
                    "adam_id": "123456789",
                    "bundle_id": "com.giggle.check",
                    "version": "2.1.0",
                    "url": "https://evil.example.net/app.ipa",
                    "sha256": sha,
                },
                manifest_url="https://cdn.example.com/app/manifest.json",
                adam_id="123456789",
                bundle_id="com.giggle.check",
            )

    def test_event_status_and_redaction(self):
        pending = parse_event_status(
            {"eventType": "ASSOCIATE", "eventStatus": "PENDING", "numRequested": 1, "numCompleted": 0},
            "ASSOCIATE",
        )
        self.assertEqual(pending.state, "pending")

        done = parse_event_status(
            {
                "eventType": "ASSOCIATE",
                "eventStatus": "COMPLETE",
                "numRequested": 1,
                "numCompleted": 0,
                "failures": [{"errorNumber": 9616, "errorMessage": "License already assigned", "serialNumbers": ["SN12345678"]}],
            },
            "ASSOCIATE",
        )
        self.assertEqual(done.state, "complete")
        self.assertEqual(len(done.failures), 1)
        self.assertTrue(is_idempotent_failure("assign", "9616"))
        self.assertFalse(is_idempotent_failure("assign", "9709"))
        self.assertTrue(is_idempotent_failure("revoke", "9610"))

        self.assertTrue(
            has_device_assignment(
                {"assignments": [{"adamId": "100", "pricingParam": "STDQ", "serialNumber": "SN12345678"}]},
                "100",
                "STDQ",
                "SN12345678",
            )
        )
        self.assertEqual(extract_next_page({"currentPageIndex": 0, "totalPages": 2}, 0), 1)
        self.assertIsNone(extract_next_page({"currentPageIndex": 1, "totalPages": 2}, 1))

        redacted = redact_payload(
            {"notificationAuthToken": "secret", "nested": {"sToken": "abc"}, "msg": "leak tok-123"},
            content_token="tok-123",
        )
        self.assertEqual(redacted["notificationAuthToken"], "[REDACTED]")
        self.assertEqual(redacted["nested"]["sToken"], "[REDACTED]")
        self.assertEqual(redacted["msg"], "leak [REDACTED]")


class AppleVppClientHttpTest(unittest.IsolatedAsyncioTestCase):
    """使用 httpx.MockTransport 验证异步 VPP 客户端的请求参数、批量提交与错误处理。"""

    async def test_filtered_assignments_and_batch_disassociate(self):
        token = _make_token()
        seen_requests: list[httpx.Request] = []

        def handler(request: httpx.Request) -> httpx.Response:
            seen_requests.append(request)
            self.assertEqual(request.headers["Authorization"], f"Bearer {token}")
            if request.url.path.endswith("/assignments"):
                return httpx.Response(
                    200,
                    json={
                        "uId": "12345",
                        "currentPageIndex": 0,
                        "totalPages": 1,
                        "assignments": [
                            {"adamId": "999", "pricingParam": "STDQ", "serialNumber": "SN12345678"}
                        ],
                    },
                )
            if request.url.path.endswith("/assets/disassociate"):
                body = json.loads(request.content.decode("utf-8"))
                self.assertEqual(body["serialNumbers"], ["SN12345678", "SN87654321"])
                return httpx.Response(200, json={"uId": "12345", "eventId": "evt-batch-1"})
            if request.url.path.endswith("/status"):
                return httpx.Response(429, headers={"Retry-After": "12"}, json={"errorMessage": "rate limited"})
            return httpx.Response(404)

        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as http_client:
            client = AppleVppClient(TokenProvider(content_token=token), http_client)

            data, _ = await client.get_assignments(
                serial_number="SN12345678", adam_id="999", pricing_param="STDQ"
            )
            self.assertTrue(has_device_assignment(data, "999", "STDQ", "SN12345678"))
            self.assertEqual(seen_requests[0].url.params["adamId"], "999")
            self.assertEqual(seen_requests[0].url.params["pricingParam"], "STDQ")

            resp, _ = await client.disassociate_assets(
                adam_id="999", pricing_param="STDQ", serial_numbers=["SN12345678", "SN87654321"]
            )
            self.assertEqual(resp["eventId"], "evt-batch-1")

            with self.assertRaises(VppError) as ctx:
                await client.get_event_status("evt-batch-1")
            self.assertTrue(ctx.exception.retryable)
            self.assertEqual(ctx.exception.retry_after, 12)
            self.assertEqual(ctx.exception.http_status, 429)
