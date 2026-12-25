"""验证 ERP 批次追溯拉取服务的时间解析、幂等事件 ID、原始 create_date 保留与复合游标推进。"""

from datetime import UTC, datetime
import unittest

from app.services.erp_trace_pull import (
    _build_identity_and_attrs,
    _resolve_lot_timestamps,
    _trace_event_uuid,
    parse_erp_datetime,
)


class ErpTracePullUnitTest(unittest.TestCase):
    """独立验证 ERP 追溯拉取的数据解析与时间一致性逻辑。"""

    def test_parse_erp_datetime_supports_iso_utc_and_shanghai_naive(self):
        """支持带 Z 的 ISO UTC 与无时区北京时间，并统一转换为 UTC aware datetime。"""
        utc_dt = parse_erp_datetime("2026-12-25T10:00:00.123456Z")
        self.assertEqual(utc_dt, datetime(2026, 12, 25, 10, 0, 0, 123456, tzinfo=UTC))

        shanghai_dt = parse_erp_datetime("2026-12-25 18:00:00")
        self.assertEqual(shanghai_dt, datetime(2026, 12, 25, 10, 0, 0, tzinfo=UTC))

        self.assertIsNone(parse_erp_datetime(""))
        self.assertIsNone(parse_erp_datetime("invalid"))

    def test_trace_event_uuid_is_deterministic_and_distinct(self):
        """同一追溯节点重复拉取生成相同 UUID，不同节点不冲突。"""
        sml_a = {"source": "stock_move_line", "id": 1001}
        sml_b = {"source": "stock_move_line", "id": 1002}
        act_qc = {"source": "activation_qc", "id": None, "supplier_product_id": 501}

        self.assertEqual(_trace_event_uuid(10, sml_a), _trace_event_uuid(10, sml_a))
        self.assertNotEqual(_trace_event_uuid(10, sml_a), _trace_event_uuid(10, sml_b))
        self.assertNotEqual(_trace_event_uuid(10, sml_a), _trace_event_uuid(10, act_qc))

    def test_build_identity_and_attrs_extracts_device_details(self):
        """能从 ERP 返回的 device_info 中提取设备标识与标准化属性。"""
        item = {
            "lot_id": 300,
            "imei": "353510607169696",
            "device_info": {
                "imei": "353510607169696",
                "serial_number": "NHXLHYYFMK",
                "udid": "00008110-000E61CA3C47801E",
                "product_type": "iPhone14,3",
                "hardware_model": "D6AP",
                "regulatory_model": "A2484",
                "model_number": "MNCA3LL/A",
                "version_model": "LL/A",
                "product_version": "26.6",
                "build_version": "23G71",
                "activation_state": "Activated",
                "battery_capacity": 75.0,
                "cycle_count": 1228,
                "total_disk_capacity": 256000000000,
                "mlb_serial_number": "F3X21540Q720G3GD",
                "battery_serial_number": "F5D21241JPK13XD9Y",
                "oem_status": "Pass",
            },
        }
        identity, attrs = _build_identity_and_attrs(item)
        self.assertIsNotNone(identity)
        self.assertEqual(identity.imei, "353510607169696")
        self.assertEqual(identity.serial_number, "NHXLHYYFMK")
        self.assertEqual(attrs["product_type"], "iPhone14,3")
        self.assertEqual(attrs["regulatory_model"], "A2484")
        self.assertEqual(attrs["model_number"], "MNCA3")
        self.assertEqual(attrs["version"], "LL/A")
        self.assertEqual(attrs["cycle_count"], 1228)
        self.assertEqual(attrs["oem_status"], "Pass")

    def test_resolve_lot_timestamps_preserves_earliest_original_create_date(self):
        """原始创建时间取 lot / supplier_product / traces 中的最早业务时间。"""
        item = {
            "lot_id": 300,
            "create_date": "2026-12-20 10:00:00",
            "device_info": {"create_date": "2026-12-20 09:00:00"},
            "traces": [
                {"date": "2026-12-21 15:00:00"},
                {"date": "2026-12-20 09:30:00"},
            ],
        }
        created_at, device_info_at, latest_seen_at = _resolve_lot_timestamps(item)
        self.assertEqual(created_at, datetime(2026, 12, 20, 1, 0, 0, tzinfo=UTC))
        self.assertEqual(device_info_at, datetime(2026, 12, 20, 1, 0, 0, tzinfo=UTC))
        self.assertEqual(latest_seen_at, datetime(2026, 12, 21, 7, 0, 0, tzinfo=UTC))


if __name__ == "__main__":
    unittest.main()
