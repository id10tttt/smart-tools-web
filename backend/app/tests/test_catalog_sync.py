"""验证 ERP 型号/容量/颜色映射解析、容错与设备属性匹配逻辑。"""

from datetime import UTC, datetime
import hashlib
import json
import unittest

from app.models.device import Device
from app.services.catalog import (
    build_catalog_dict,
    format_storage_label,
    parse_erp_catalog_rows,
)
from app.services.device_attribute import map_product, merge_attributes


def _build_erp_response(models: list, products: list, colors: list) -> dict:
    data = {
        "schema_version": 1,
        "models": models,
        "products": products,
        "colors": colors,
    }
    raw = json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    data["version"] = hashlib.sha256(raw.encode("utf-8")).hexdigest()
    return {"state": "success", "message": "操作成功", "data": data}


class CatalogSyncUnitTest(unittest.TestCase):
    """验证 ERP 公开映射快照解析、容错与设备映射结果。"""

    def test_format_storage_label(self):
        self.assertEqual(format_storage_label("128000000000"), "128 GB")
        self.assertEqual(format_storage_label("256000000000"), "256 GB")
        self.assertEqual(format_storage_label("1000000000000"), "1 TB")
        self.assertEqual(format_storage_label("1024000000000"), "1 TB")
        self.assertIsNone(format_storage_label("256G"))
        self.assertIsNone(format_storage_label(""))

    def test_parse_erp_catalog_rows_and_map_product(self):
        payload = _build_erp_response(
            models=[
                {
                    "device_sku": "iPhone16,2",
                    "board": "D84AP",
                    "marketing_name": "iPhone 15 Pro Max",
                    "display_name": "iPhone 15 Pro Max",
                    "series": "iPhone 15",
                },
                {
                    "device_sku": "iPhone16,2",
                    "board": "D84AP-2",
                    "marketing_name": "iPhone 15 Pro Max (Alt)",
                    "display_name": "iPhone 15 Pro Max",
                    "series": "iPhone 15",
                },
            ],
            products=[
                {
                    "device_sku": "iPhone16,2",
                    "storage": "256000000000",
                    "product_name": "iPhone 15 Pro Max 256G",
                    "sku": "IP15PM-256",
                    "default_code": "IP15PM-256",
                },
                {
                    "device_sku": "iPhone16,2",
                    "storage": "invalid-storage",
                    "product_name": "Bad Row",
                    "sku": "BAD",
                    "default_code": "BAD",
                },
            ],
            colors=[
                {
                    "device_sku": "iPhone16,2",
                    "color_code": "NaturalTitanium",
                    "color": "原色钛金属",
                }
            ],
        )

        version, model_rows, product_rows, color_rows, warnings = parse_erp_catalog_rows(payload)
        self.assertEqual(version, payload["data"]["version"])
        self.assertEqual(len(model_rows), 1)
        self.assertEqual(model_rows[0]["marketing_name"], "iPhone 15 Pro Max")
        self.assertEqual(len(product_rows), 1)
        self.assertEqual(product_rows[0]["storage_label"], "256 GB")
        self.assertEqual(len(color_rows), 1)
        self.assertEqual(color_rows[0]["color_code"], "naturaltitanium")
        self.assertEqual(len(warnings), 2)

        catalog = build_catalog_dict(model_rows, product_rows, color_rows, version=version)
        mapped = map_product(
            {
                "product_type": "iPhone16,2",
                "total_disk_capacity": 256000000000,
                "enclosure_color_code": "NATURALTITANIUM",
                "device_color_code": None,
            },
            catalog,
        )
        self.assertEqual(mapped["marketing_name"], "iPhone 15 Pro Max")
        self.assertEqual(mapped["color"], "原色钛金属")
        self.assertEqual(mapped["sku"], "IP15PM-256")
        self.assertEqual(mapped["storage_label"], "256 GB")
        self.assertEqual(mapped["mapping_status"], "matched")

    def test_parse_rejects_bad_digest(self):
        payload = _build_erp_response([], [], [])
        payload["data"]["version"] = "bad-digest"
        with self.assertRaises(ValueError):
            parse_erp_catalog_rows(payload)

    def test_merge_attributes_preserves_existing_values_when_catalog_misses(self):
        now = datetime(2026, 12, 29, 10, 0, 0, tzinfo=UTC)
        device = Device(
            first_seen_at=now,
            last_seen_at=now,
            marketing_name="iPhone 15 Pro Max",
            color="黑色",
            sku="IP15PM-256",
            field_sources={},
        )
        merge_attributes(
            device,
            {"product_type": "iPhone16,2", "enclosure_color_code": "unknown"},
            now,
            "snap-1",
            {"version": "v1", "models": {}},
        )
        self.assertEqual(device.marketing_name, "iPhone 15 Pro Max")
        self.assertEqual(device.color, "黑色")
        self.assertEqual(device.sku, "IP15PM-256")
        self.assertEqual(device.mapping_status, "unmapped")


if __name__ == "__main__":
    unittest.main()
