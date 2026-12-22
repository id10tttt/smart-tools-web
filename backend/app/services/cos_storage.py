"""腾讯云 COS 对象存储封装，使用标准密钥配置并支持私有读预签名访问。"""

import asyncio
import functools
import logging
import re
from concurrent.futures import Executor
from datetime import UTC, datetime
from pathlib import Path
from typing import Optional
from uuid import UUID

from qcloud_cos import CosConfig, CosS3Client

from app.core.config import Settings

logger = logging.getLogger(__name__)
SAFE_SEGMENT = re.compile(r"[^a-zA-Z0-9._-]+")
SAFE_EXT = re.compile(r"^\.[a-zA-Z0-9]{1,10}$")


def sanitize_filename(filename: Optional[str]) -> str:
    """保留安全的文件名用于展示，防止路径穿越和空字节。"""
    raw = Path((filename or "attachment").replace("\x00", "")).name.strip()
    cleaned = SAFE_SEGMENT.sub("_", raw).strip("._")
    return cleaned[:180] or "attachment"


def build_object_key(
    prefix: str, category: str, captured_at: datetime, device_uuid: UUID, attachment_uuid: UUID, filename: str
) -> str:
    """按类别、日期和设备组织对象路径，避免热分区并便于生命周期归档。"""
    base = prefix.strip("/")
    safe_category = SAFE_SEGMENT.sub("_", category.strip().lower()).strip("._") or "general"
    ext = Path(filename).suffix.lower()
    if not SAFE_EXT.match(ext):
        ext = ""
    day = captured_at.astimezone(UTC).strftime("%Y/%m/%d")
    parts = [part for part in (base, safe_category, day, str(device_uuid), f"{attachment_uuid}{ext}") if part]
    return "/".join(parts)


class CosStorage:
    """封装腾讯云 COS 同步 SDK，在异步接口中通过线程池执行文件上传与删除。"""

    def __init__(self, settings: Settings):
        self.bucket = settings.COS_BUCKET
        self.prefix = settings.COS_PREFIX
        self.camera_dataset_prefix = settings.COS_CAMERA_DATASET_PREFIX
        self.default_expires = settings.COS_URL_EXPIRE_SECONDS
        config = CosConfig(
            Region=settings.COS_REGION,
            SecretId=settings.COS_SECRET_ID,
            SecretKey=settings.COS_SECRET_KEY,
            Token=settings.COS_TOKEN,
            Scheme=settings.COS_SCHEME,
        )
        self.client = CosS3Client(config)

    async def upload_file(
        self, object_key: str, file_path: Path, content_type: str, *, executor: Optional[Executor] = None
    ) -> None:
        """从本地临时文件流式/分片上传至 COS，使用独立线程池避免阻塞高优先级质检报告上报。"""
        loop = asyncio.get_running_loop()
        fn = functools.partial(
            self.client.upload_file,
            Bucket=self.bucket,
            Key=object_key,
            LocalFilePath=str(file_path),
            ContentType=content_type,
        )
        await loop.run_in_executor(executor, fn)

    async def put_bytes(
        self, object_key: str, data: bytes, content_type: str, *, executor: Optional[Executor] = None
    ) -> None:
        """将内存字节内容（如标注索引 JSON）写入 COS。"""
        loop = asyncio.get_running_loop()
        fn = functools.partial(
            self.client.put_object,
            Bucket=self.bucket,
            Key=object_key,
            Body=data,
            ContentType=content_type,
            EnableMD5=True,
        )
        await loop.run_in_executor(executor, fn)

    def presign_get_url(self, object_key: str, expires: Optional[int] = None) -> str:
        """为私有 Bucket 对象签发短期临时下载链接。"""
        return self.client.get_presigned_url(
            Method="GET",
            Bucket=self.bucket,
            Key=object_key,
            Expired=expires or self.default_expires,
        )

    async def delete_object(self, object_key: str, *, executor: Optional[Executor] = None) -> None:
        """入库失败时补偿清理已上传对象，不掩盖主异常。"""
        try:
            loop = asyncio.get_running_loop()
            fn = functools.partial(self.client.delete_object, Bucket=self.bucket, Key=object_key)
            await loop.run_in_executor(executor, fn)
        except Exception:
            logger.warning("COS 补偿删除对象失败 key=%s", object_key)
