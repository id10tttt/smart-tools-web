"""请求日志脱敏序列化、截断与 7 天保留策略单元测试。"""

import json
import unittest
from unittest.mock import AsyncMock, MagicMock

from app.services.request_log import (
    cleanup_request_logs,
    serialize_request_body,
)


class RequestLogSerializeTest(unittest.TestCase):
    def test_sensitive_fields_are_redacted_recursively(self):
        payload = {
            "username": "alice",
            "password": "super-secret-password",
            "nested": {
                "access_token": "tok_123",
                "wifi_pwd": "wifi-pass",
                "imei": "356938035643809",
            },
            "items": [
                {"Authorization": "Bearer xyz", "ok": True},
            ],
        }
        raw = serialize_request_body(payload)
        self.assertIsNotNone(raw)
        parsed = json.loads(raw)
        self.assertEqual(parsed["username"], "alice")
        self.assertEqual(parsed["password"], "***")
        self.assertEqual(parsed["nested"]["access_token"], "***")
        self.assertEqual(parsed["nested"]["wifi_pwd"], "***")
        self.assertEqual(parsed["nested"]["imei"], "356938035643809")
        self.assertEqual(parsed["items"][0]["Authorization"], "***")
        self.assertTrue(parsed["items"][0]["ok"])

    def test_large_payload_is_truncated(self):
        payload = {"data": "a" * 500}
        raw = serialize_request_body(payload, max_chars=120)
        self.assertIsNotNone(raw)
        self.assertIn("[truncated,", raw)
        self.assertTrue(raw.startswith('{"data":"'))

    def test_none_and_empty_return_none(self):
        self.assertIsNone(serialize_request_body(None))
        self.assertIsNone(serialize_request_body(""))
        self.assertIsNone(serialize_request_body(b""))


class RequestLogCleanupTest(unittest.IsolatedAsyncioTestCase):
    async def test_cleanup_stops_when_batch_not_full(self):
        session = MagicMock()
        tx = AsyncMock()
        tx.__aenter__.return_value = None
        tx.__aexit__.return_value = None
        session.begin.return_value = tx

        first_result = MagicMock(rowcount=5000)
        second_result = MagicMock(rowcount=123)
        session.execute = AsyncMock(side_effect=[first_result, second_result])

        deleted = await cleanup_request_logs(session, retention_days=7, batch_size=5000, max_batches=10)
        self.assertEqual(deleted, 5123)
        self.assertEqual(session.execute.await_count, 2)


if __name__ == "__main__":
    unittest.main()
