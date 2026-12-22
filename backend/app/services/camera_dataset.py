"""与 ERP 对齐的相机训练样本分类、COS 目录归档及标注索引生成。

COS 目录结构与 ERP `oms_api/utils/camera_dataset.py` 保持一致：
- 异常样本：{prefix}/abnormal/{异常项名称}/{model}/{device}/{camera}/{sample_id}.{ext}
- 正常样本：{prefix}/normal/{model}/{device}/{camera}/{sample_id}.{ext}
- 同目录旁挂标注索引：{sample_id}.json（包含 issues、remarks、categories、annotation_status="unannotated" 等）
- 全局完成索引：{prefix}/_index/{sample_id}/complete.json
"""

import asyncio
import functools
import json
import re
from concurrent.futures import Executor
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Optional
from uuid import UUID

from fastapi import HTTPException

try:
    from PIL import Image
except ImportError:  # pragma: no cover - 仅当精简环境未安装 Pillow 时兜底
    Image = None

DEFAULT_CAMERA_DATASET_PREFIX = "giggle-check/camera-dataset"
CAMERAS = {"front", "rear", "ultra", "tele"}
MODEL_PATTERN = re.compile(r"^[A-Za-z0-9][A-Za-z0-9,._-]{0,63}$")
IMEI_PATTERN = re.compile(r"^[0-9]{15}$")


@dataclass(frozen=True)
class PreparedCameraSample:
    """校验后的相机样本归档方案：多异常项归档路径、旁挂 JSON 索引与元数据。"""

    image_keys: list[str]
    sidecar_keys: list[str]
    complete_index_key: str
    content_type: str
    extension: str
    index_bytes: bytes
    index_dict: dict


def is_camera_dataset_sample(category: str, metadata: dict) -> bool:
    """判断附件是否为携带人工分类（normal/abnormal）的相机数据集样张。"""
    return category == "camera_sample" and isinstance(metadata, dict) and metadata.get("classification") in (
        "normal",
        "abnormal",
    )


def sanitize_issue_categories(issues: list[dict]) -> list[str]:
    """直接采用质检问题原名，路径分隔符转为全角字符以保留单层目录。"""
    categories: set[str] = set()
    for issue in issues:
        name = issue["name"].strip().replace("/", "／").replace("\\", "＼")
        name = re.sub(r"[\x00-\x1f\x7f]", "", name)
        if name and name not in {".", ".."}:
            categories.add(name)
    return sorted(categories or {"未选择异常项"})


def _inspect_image(file_path: Path, fallback_content_type: str) -> tuple[str, str, Optional[int], Optional[int]]:
    """使用 Pillow 校验 JPEG/MPO/PNG 原图并提取宽高；MPO 按标准 .jpg 归档。"""
    if Image is None:
        ext = "png" if fallback_content_type == "image/png" else "jpg"
        ct = "image/png" if ext == "png" else "image/jpeg"
        return ext, ct, None, None
    try:
        with Image.open(file_path) as img:
            image_format, (width, height) = img.format, img.size
            if image_format not in {"JPEG", "MPO", "PNG"} or min(width, height) < 32 or width * height > 80_000_000:
                raise ValueError(f"仅接受有效的 JPEG、PNG 原始照片 (format={image_format}, size={width}x{height})")
            img.load()
    except ValueError:
        raise
    except Exception as exc:
        raise ValueError(f"无法解析原始照片: {exc}") from exc
    ext = "png" if image_format == "PNG" else "jpg"
    ct = "image/png" if image_format == "PNG" else "image/jpeg"
    return ext, ct, width, height


def _normalize_device_segment(raw_device: Optional[str], fallback_imei: Optional[str], fallback_sn: Optional[str]) -> str:
    candidate = (raw_device or "").strip()
    if IMEI_PATTERN.fullmatch(candidate):
        return candidate
    if candidate.startswith("unknown-"):
        try:
            return "unknown-" + str(UUID(candidate[8:]))
        except ValueError as exc:
            raise ValueError("设备标识不合法") from exc
    if fallback_imei and IMEI_PATTERN.fullmatch(fallback_imei.strip()):
        return fallback_imei.strip()
    if fallback_sn and re.fullmatch(r"[A-Za-z0-9._-]{4,64}", fallback_sn.strip()):
        return fallback_sn.strip().upper()
    raise ValueError("设备标识不合法")


def _normalize_model_segment(raw_model: Optional[str], fallback_model: Optional[str]) -> str:
    candidate = (raw_model or fallback_model or "").strip()
    if MODEL_PATTERN.fullmatch(candidate):
        return candidate
    if fallback_model and MODEL_PATTERN.fullmatch(fallback_model.strip()):
        return fallback_model.strip()
    raise ValueError("型号不合法")


async def prepare_camera_sample(
    metadata: dict,
    file_path: Path,
    *,
    sha256: str,
    sample_uuid: UUID,
    captured_at: datetime,
    fallback_content_type: str,
    fallback_model: Optional[str] = None,
    fallback_imei: Optional[str] = None,
    fallback_sn: Optional[str] = None,
    prefix: str = DEFAULT_CAMERA_DATASET_PREFIX,
    executor: Optional[Executor] = None,
) -> PreparedCameraSample:
    """校验相机样本元数据与图像，生成与 ERP 一致的 normal/abnormal 分类 COS 路径与标注索引。"""
    try:
        sample_id = str(UUID(str(metadata.get("id") or sample_uuid)))
        raw_insp_id = metadata.get("inspectionID") or metadata.get("inspection_id")
        inspection_id = str(UUID(str(raw_insp_id))) if raw_insp_id else None

        classification = metadata.get("classification")
        if classification not in {"normal", "abnormal"}:
            raise ValueError("分类不合法")

        camera = metadata.get("camera")
        if camera not in CAMERAS:
            raise ValueError("镜头不合法")

        model = _normalize_model_segment(metadata.get("model"), fallback_model)
        device = _normalize_device_segment(metadata.get("device"), fallback_imei, fallback_sn)

        issues = metadata.get("issues")
        if issues is None:
            issues = []
        remarks = metadata.get("remarks")
        if remarks is None:
            remarks = []
        if not isinstance(issues, list) or len(issues) > 40 or not isinstance(remarks, list) or len(remarks) > 2:
            raise ValueError("异常项不合法")
        for issue in issues:
            if (
                not isinstance(issue, dict)
                or type(issue.get("id")) is not int
                or not isinstance(issue.get("name"), str)
                or not 1 <= len(issue["name"]) <= 100
            ):
                raise ValueError("异常项不合法")
        if any(not isinstance(remark, str) or len(remark) > 500 for remark in remarks):
            raise ValueError("异常备注不合法")

        if (classification == "normal" and (issues or remarks)) or (
            classification == "abnormal" and not (issues or any(r.strip() for r in remarks))
        ):
            raise ValueError("人工分类和异常项不一致")

        loop = asyncio.get_running_loop()
        ext, content_type, width, height = await loop.run_in_executor(
            executor, functools.partial(_inspect_image, file_path, fallback_content_type)
        )
    except ValueError as error:
        raise HTTPException(422, f"相机样本数据不合法: {error}") from error

    clean_prefix = (prefix or DEFAULT_CAMERA_DATASET_PREFIX).strip("/")
    categories = sanitize_issue_categories(issues) if classification == "abnormal" else []
    directories = (
        [f"{clean_prefix}/abnormal/{category}/{model}/{device}/{camera}" for category in categories]
        if categories
        else [f"{clean_prefix}/normal/{model}/{device}/{camera}"]
    )
    image_keys = [f"{directory}/{sample_id}.{ext}" for directory in directories]
    sidecar_keys = [f"{key.rsplit('.', 1)[0]}.json" for key in image_keys]
    complete_index_key = f"{clean_prefix}/_index/{sample_id}/complete.json"

    index_dict: dict = {
        "sample_id": sample_id,
        "inspection_id": inspection_id,
        "captured_at": captured_at.isoformat(),
        "model": model,
        "device": device,
        "camera": camera,
        "classification": classification,
        "issues": issues,
        "remarks": remarks,
        "categories": categories,
        "annotation_status": "unannotated",
        "width": width,
        "height": height,
        "sha256": sha256,
        "image_keys": image_keys,
    }
    index_bytes = json.dumps(index_dict, ensure_ascii=False, sort_keys=True).encode("utf-8")

    return PreparedCameraSample(
        image_keys=image_keys,
        sidecar_keys=sidecar_keys,
        complete_index_key=complete_index_key,
        content_type=content_type,
        extension=ext,
        index_bytes=index_bytes,
        index_dict=index_dict,
    )
