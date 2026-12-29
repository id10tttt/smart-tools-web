"""服务配置由运行环境提供。"""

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
    DB_POOL_SIZE: int = Field(default=10, ge=2, le=200)
    DB_MAX_OVERFLOW: int = Field(default=10, ge=0, le=200)
    DB_POOL_TIMEOUT: int = Field(default=30, ge=5, le=120)
    DB_POOL_RECYCLE: int = Field(default=1800, ge=60, le=86400)
    DB_POOL_PRE_PING: bool = False

    REDIS_HOST: Optional[str] = None
    REDIS_PORT: int = Field(default=6379, ge=1, le=65535)
    REDIS_DB: int = Field(default=0, ge=0)

    # 请求日志保留天数（超过该天数的记录由定时任务自动清理）
    REQUEST_LOG_RETENTION_DAYS: int = Field(default=7, ge=1, le=365)

    # ERP RSA+JWT 认证配置（与 Android PDA 保持一致）
    ERP_BASE_URL: Optional[str] = None
    ERP_USERNAME: Optional[str] = None
    ERP_PASSWORD: Optional[str] = Field(default=None, repr=False)
    ERP_REPORT_PATH: str = "/api/v1/giggle/check/report"
    ERP_TRACES_PATH: str = "/api/v1/stock/lot/traces"
    ERP_MAPPINGS_PATH: str = "/api/v1/oms/device/mappings"
    ERP_CATALOG_SYNC_INTERVAL_SECONDS: float = Field(default=300.0, gt=0, le=86400)
    ERP_SYNC_TIMEOUT_SECONDS: float = Field(default=30.0, gt=0, le=300)
    ERP_SYNC_RATE_LIMIT: str = "30/m"
    ERP_TRACE_PULL_ENABLED: bool = False
    ERP_TRACE_PULL_LIMIT: int = Field(default=200, ge=1, le=200)
    ERP_TRACE_PULL_MAX_PAGES: int = Field(default=10, ge=1, le=100)
    ERP_TRACE_PULL_INTERVAL_SECONDS: float = Field(default=30.0, gt=0, le=3600)

    # Apple VPP (Apps and Books v2) 单位置异步分发配置
    VPP_TOKEN_FILE: Optional[Path] = None
    VPP_CONTENT_TOKEN: Optional[str] = Field(default=None, repr=False)
    VPP_SERVICE_ID: Optional[str] = None
    VPP_SERVICE_NAME: str = "Smart Tools VPP Service"
    VPP_WEBHOOK_URL: Optional[str] = None
    VPP_WEBHOOK_SECRET: Optional[str] = Field(default=None, repr=False)
    VPP_LICENSE_EXPIRE_DAYS: int = Field(default=7, ge=0, le=365)
    VPP_HTTP_TIMEOUT_SECONDS: float = Field(default=15.0, gt=0, le=60)
    VPP_TASK_TIMEOUT_MINUTES: int = Field(default=60, ge=5, le=1440)
    VPP_REVOKE_BATCH_SIZE: int = Field(default=100, ge=1, le=100)

    @property
    def vpp_enabled(self) -> bool:
        """配置了内容令牌文件或环境变量令牌时启用 VPP 分发服务。"""
        return bool(self.VPP_TOKEN_FILE or self.VPP_CONTENT_TOKEN)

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
    def erp_trace_pull_enabled(self) -> bool:
        """显式开启开关且 ERP 凭据齐全时启用历史/增量追溯拉取任务。"""
        return self.ERP_TRACE_PULL_ENABLED and self.erp_sync_enabled

    @property
    def erp_traces_url(self) -> Optional[str]:
        """拼接 ERP 批次追溯分页拉取地址。"""
        if not self.ERP_BASE_URL:
            return None
        base = self.ERP_BASE_URL.rstrip("/")
        path = "/" + self.ERP_TRACES_PATH.lstrip("/")
        return f"{base}{path}"

    @property
    def erp_mappings_url(self) -> Optional[str]:
        """拼接 ERP 设备型号与颜色映射公开快照地址。"""
        if not self.ERP_BASE_URL:
            return None
        base = self.ERP_BASE_URL.rstrip("/")
        path = "/" + self.ERP_MAPPINGS_PATH.lstrip("/")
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
    """API 专用 JWT 密钥、RSA 私钥、对象存储和读取限制。"""

    CONSOLE_JWT_SECRET: str = Field(repr=False, min_length=32)
    CONSOLE_JWT_EXPIRE_SECONDS: int = Field(default=43200, ge=300, le=604800)
    read_limit_per_minute: int = Field(default=0, ge=0)

    # Cloudflare Turnstile 登录人机验证与防暴力破解限流
    TURNSTILE_SITE_KEY: Optional[str] = None
    TURNSTILE_SECRET_KEY: Optional[str] = Field(default=None, repr=False)
    LOGIN_RATE_LIMIT_MAX_ATTEMPTS: int = Field(default=10, ge=3, le=200)
    LOGIN_RATE_LIMIT_WINDOW_SECONDS: int = Field(default=300, ge=60, le=3600)

    RSA_PRIVATE_KEY: Optional[str] = Field(default=None, repr=False)
    RSA_PRIVATE_KEY_FILE: Optional[Path] = None
    RSA_PUBLIC_KEY_FILE: Optional[Path] = None
    RSA_ENCRYPT_PWD: Optional[str] = Field(default=None, repr=False)

    COS_SECRET_ID: Optional[str] = Field(default=None, repr=False)
    COS_SECRET_KEY: Optional[str] = Field(default=None, repr=False)
    COS_REGION: Optional[str] = None
    COS_BUCKET: Optional[str] = None
    COS_TOKEN: Optional[str] = Field(default=None, repr=False)
    COS_PREFIX: str = "attachments"
    COS_CAMERA_DATASET_PREFIX: str = "giggle-check/camera-dataset"
    COS_SCHEME: str = "https"
    COS_URL_EXPIRE_SECONDS: int = Field(default=900, ge=60, le=86400)
    ATTACHMENT_MAX_CONCURRENCY: int = Field(default=8, ge=1, le=64)
    ATTACHMENT_ACQUIRE_TIMEOUT_SECONDS: float = Field(default=5.0, gt=0, le=60)

    @property
    def cos_configured(self) -> bool:
        """腾讯云 COS 四项核心参数全部配置后才启用对象存储。"""
        return all((self.COS_SECRET_ID, self.COS_SECRET_KEY, self.COS_REGION, self.COS_BUCKET))

    @property
    def turnstile_enabled(self) -> bool:
        """Site Key 与 Secret Key 同时配置时启用登录 Cloudflare Turnstile 校验。"""
        return bool(self.TURNSTILE_SITE_KEY and self.TURNSTILE_SECRET_KEY)

    @property
    def jwt_signing_secret(self) -> str:
        """返回控制台 JWT 签名密钥。"""
        return self.CONSOLE_JWT_SECRET

    @model_validator(mode="after")
    def validate_security(self) -> Self:
        """校验 JWT 密钥不含空白且 COS 四项参数完整。"""
        if any(c.isspace() for c in self.CONSOLE_JWT_SECRET):
            raise ValueError("CONSOLE_JWT_SECRET 不能包含空白字符")
        cos_fields = (self.COS_SECRET_ID, self.COS_SECRET_KEY, self.COS_REGION, self.COS_BUCKET)
        if any(cos_fields) and not all(cos_fields):
            raise ValueError("COS_SECRET_ID、COS_SECRET_KEY、COS_REGION 和 COS_BUCKET 必须同时配置")
        if self.COS_SCHEME not in ("http", "https"):
            raise ValueError("COS_SCHEME 仅支持 http 或 https")
        if bool(self.TURNSTILE_SITE_KEY) != bool(self.TURNSTILE_SECRET_KEY):
            raise ValueError("TURNSTILE_SITE_KEY 和 TURNSTILE_SECRET_KEY 必须同时配置")
        return self
