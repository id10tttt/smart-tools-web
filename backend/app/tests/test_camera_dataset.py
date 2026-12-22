"""验证与 ERP 对齐的相机训练样本 COS 路径生成、normal/abnormal 分类与旁挂标注索引。"""

import json
import tempfile
import unittest
from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

from fastapi import HTTPException

from app.services.camera_dataset import is_camera_dataset_sample, prepare_camera_sample

try:
    from PIL import Image
except ImportError:
    Image = None


class CameraDatasetServiceTest(unittest.IsolatedAsyncioTestCase):
    async def _make_jpeg(self, directory: Path) -> Path:
        path = directory / "sample.jpg"
        if Image is not None:
            Image.new("RGB", (64, 64), color=(200, 120, 80)).save(path, format="JPEG")
        else:
            path.write_bytes(b"\xff\xd8\xff\xe0dummy-jpeg")
        return path

    async def test_abnormal_camera_sample_matches_erp_cos_layout(self):
        sample_id = uuid4()
        inspection_id = uuid4()
        captured_at = datetime(2026, 12, 22, 9, 30, tzinfo=UTC)
        metadata = {
            "id": str(sample_id),
            "inspectionID": str(inspection_id),
            "model": "iPhone17,2",
            "device": "357343966270954",
            "camera": "ultra",
            "classification": "abnormal",
            "issues": [{"id": 101, "name": "小水印"}],
            "remarks": [],
        }
        self.assertTrue(is_camera_dataset_sample("camera_sample", metadata))

        with tempfile.TemporaryDirectory() as tmp:
            img_path = await self._make_jpeg(Path(tmp))
            prepared = await prepare_camera_sample(
                metadata,
                img_path,
                sha256="a" * 64,
                sample_uuid=sample_id,
                captured_at=captured_at,
                fallback_content_type="image/jpeg",
            )

        expected_img = f"giggle-check/camera-dataset/abnormal/小水印/iPhone17,2/357343966270954/ultra/{sample_id}.jpg"
        expected_json = f"giggle-check/camera-dataset/abnormal/小水印/iPhone17,2/357343966270954/ultra/{sample_id}.json"
        self.assertEqual(prepared.image_keys, [expected_img])
        self.assertEqual(prepared.sidecar_keys, [expected_json])
        self.assertEqual(prepared.complete_index_key, f"giggle-check/camera-dataset/_index/{sample_id}/complete.json")
        decoded = json.loads(prepared.index_bytes.decode("utf-8"))
        self.assertEqual(decoded["classification"], "abnormal")
        self.assertEqual(decoded["categories"], ["小水印"])
        self.assertEqual(decoded["annotation_status"], "unannotated")
        self.assertEqual(decoded["image_keys"], [expected_img])

    async def test_normal_camera_sample_and_inconsistent_label_rejected(self):
        sample_id = uuid4()
        captured_at = datetime(2026, 12, 22, 9, 30, tzinfo=UTC)
        normal_meta = {
            "id": str(sample_id),
            "model": "iPhone17,2",
            "device": "357343966270954",
            "camera": "ultra",
            "classification": "normal",
            "issues": [],
            "remarks": [],
        }
        with tempfile.TemporaryDirectory() as tmp:
            img_path = await self._make_jpeg(Path(tmp))
            prepared = await prepare_camera_sample(
                normal_meta,
                img_path,
                sha256="b" * 64,
                sample_uuid=sample_id,
                captured_at=captured_at,
                fallback_content_type="image/jpeg",
            )
            self.assertEqual(
                prepared.image_keys,
                [f"giggle-check/camera-dataset/normal/iPhone17,2/357343966270954/ultra/{sample_id}.jpg"],
            )

            invalid_meta = {**normal_meta, "classification": "abnormal"}
            with self.assertRaises(HTTPException) as ctx:
                await prepare_camera_sample(
                    invalid_meta,
                    img_path,
                    sha256="b" * 64,
                    sample_uuid=sample_id,
                    captured_at=captured_at,
                    fallback_content_type="image/jpeg",
                )
            self.assertEqual(ctx.exception.status_code, 422)
