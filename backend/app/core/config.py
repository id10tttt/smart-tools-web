"""服务配置由运行环境提供。"""

import hashlib
from pathlib import Path
from typing import Optional, Self

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import URL


API_V1_STR = "/api/v1"
MAX_BATCH = 100
MAX_BODY = 10 * 1024 * 1024
MAX_ATTACHMENT_SIZE = 50 * 1024 * 1024
MAX_ATTACHMENT_BODY = MAX_ATTACHMENT_SIZE + 2 * 1024 * 1024


class ServiceSettings(BaseSettings):
    """API、Worker 和 Beat 共用的连接配置，系统环境变量优先。"""

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[2] / ".env",
        env_file_encoding="utf-8",
        hide_input_in_errors=True,
        env_ignore_empty=True,
        extra="ignore",
    )

    POSTGRES_SERVER: str = "db"
    POSTGRES_PORT: int = Field(default=5432, ge=1, le=65535)
    POSTGRES_USER: str = "smart"
    POSTGRES_PASSWORD: str = Field(repr=False, min_length=1)
    POSTGRES_DB: str = "smart"

    REDIS_HOST: Optional[str] = None
    REDIS_PORT: int = Field(default=6379, ge=1, le=65535)
    REDIS_DB: int = Field(default=0, ge=0)

    # ERP RSA+JWT 认证配置（与 Android PDA 保持一致）
    ERP_BASE_URL: Optional[str] = None
    ERP_USERNAME: Optional[str] = None
    ERP_PASSWORD: Optional[str] = Field(default=None, repr=False)
    ERP_REPORT_PATH: str = "/api/v1/giggle/check/report"
    ERP_SYNC_TIMEOUT_SECONDS: float = Field(default=30.0, gt=0, le=300)
    ERP_SYNC_RATE_LIMIT: str = "30/m"

    @property
    def erp_sync_enabled(self) -> bool:
        """ERP 地址与用户名密码齐全时启用质检报告自动同步。"""
        return all((self.ERP_BASE_URL, self.ERP_USERNAME, self.ERP_PASSWORD))

    @property
    def erp_report_url(self) -> Optional[str]:
        """拼接质检报告同步地址。"""
        if not self.ERP_BASE_URL:
            return None
        base = self.ERP_BASE_URL.rstrip("/")
        path = "/" + self.ERP_REPORT_PATH.lstrip("/")
        return f"{base}{path}"

    @property
    def database_url(self) -> str:
        """使用原始用户名和密码构造异步连接地址，正确转义特殊字符。"""
        return URL.create(
            "postgresql+asyncpg",
            username=self.POSTGRES_USER,
            password=self.POSTGRES_PASSWORD,
            host=self.POSTGRES_SERVER,
            port=self.POSTGRES_PORT,
            database=self.POSTGRES_DB,
        ).render_as_string(hide_password=False)

    @property
    def redis_url(self) -> Optional[str]:
        """本地 API 未指定 Redis 主机时禁用缓存。"""
        if not self.REDIS_HOST:
            return None
        return URL.create(
            "redis", host=self.REDIS_HOST, port=self.REDIS_PORT, database=str(self.REDIS_DB)
        ).render_as_string()

    @model_validator(mode="after")
    def validate_erp(self) -> Self:
        """避免 ERP 同步凭据只填写用户名或密码其中一项。"""
        if bool(self.ERP_USERNAME) != bool(self.ERP_PASSWORD):
            raise ValueError("ERP_USERNAME 和 ERP_PASSWORD 必须同时配置")
        return self


class Settings(ServiceSettings):
    """API 专用调用凭据、RSA 密钥、对象存储、商品字典和读取限制。"""

    DESKTOP_API_TOKEN: str = Field(repr=False, min_length=32)
    IOS_API_TOKEN: str = Field(repr=False, min_length=32)
    READER_API_TOKEN: str = Field(repr=False, min_length=32)
    smart_catalog: Optional[dict] = None
    smart_catalog_file: Optional[Path] = None
    read_limit_per_minute: int = Field(default=0, ge=0)

    RSA_PRIVATE_KEY: Optional[str] = Field(default=None, repr=False)
    RSA_PRIVATE_KEY_FILE: Optional[Path] = None

    CONSOLE_JWT_SECRET: Optional[str] = Field(default=None, repr=False)
    CONSOLE_JWT_EXPIRE_SECONDS: int = Field(default=43200, ge=300, le=604800)

    COS_SECRET_ID: Optional[str] = Field(default=None, repr=False)
    COS_SECRET_KEY: Optional[str] = Field(default=None, repr=False)
    COS_REGION: Optional[str] = None
    COS_BUCKET: Optional[str] = None
    COS_TOKEN: Optional[str] = Field(default=None, repr=False)
    COS_PREFIX: str = "attachments"
    COS_SCHEME: str = "https"
    COS_URL_EXPIRE_SECONDS: int = Field(default=900, ge=60, le=86400)

    @property
    def smart_tokens(self) -> dict[str, str]:
        """保留已有来源名称，确保事件去重和读写权限兼容。"""
        return {
            "desktop": self.DESKTOP_API_TOKEN,
            "ios": self.IOS_API_TOKEN,
            "reader": self.READER_API_TOKEN,
        }

    @property
    def cos_configured(self) -> bool:
        """腾讯云 COS 四项核心参数全部配置后才启用对象存储。"""
        return all((self.COS_SECRET_ID, self.COS_SECRET_KEY, self.COS_REGION, self.COS_BUCKET))

    @property
    def jwt_signing_secret(self) -> str:
        """优先使用显式配置的控制台 JWT 密钥，未配置时从只读令牌派生。"""
        if self.CONSOLE_JWT_SECRET:
            return self.CONSOLE_JWT_SECRET
        return hashlib.sha256(f"smart-tools-console:{self.READER_API_TOKEN}".encode()).hexdigest()

    @model_validator(mode="after")
    def validate_tokens(self) -> Self:
        """禁止不同调用方共享令牌、凭据含空白或 COS 参数只配置一半。"""
        tokens = self.smart_tokens.values()
        if len(set(tokens)) != len(tokens) or any(any(c.isspace() for c in token) for token in tokens):
            raise ValueError("调用令牌必须互不相同且不能包含空白字符")
        cos_fields = (self.COS_SECRET_ID, self.COS_SECRET_KEY, self.COS_REGION, self.COS_BUCKET)
        if any(cos_fields) and not all(cos_fields):
            raise ValueError("COS_SECRET_ID、COS_SECRET_KEY、COS_REGION 和 COS_BUCKET 必须同时配置")
        if self.COS_SCHEME not in ("http", "https"):
            raise ValueError("COS_SCHEME 仅支持 http 或 https")
        return self
