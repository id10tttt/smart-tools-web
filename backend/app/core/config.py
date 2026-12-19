"""服务配置由运行环境提供。"""

from pathlib import Path
from typing import Optional

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


API_V1_STR = "/api/v1"
MAX_BATCH = 100
MAX_BODY = 2 * 1024 * 1024


class Settings(BaseSettings):
    """在应用启动时读取数据库连接、调用令牌和版本化商品字典。"""

    model_config = SettingsConfigDict(hide_input_in_errors=True, env_ignore_empty=True)

    database_url: str = Field(repr=False)
    smart_tokens: dict[str, str] = Field(repr=False)
    smart_catalog: Optional[dict] = None
    smart_catalog_file: Optional[Path] = None
    redis_url: Optional[str] = Field(default=None, repr=False)
    read_limit_per_minute: int = Field(default=0, ge=0)

    @field_validator("smart_tokens")
    @classmethod
    def validate_tokens(cls, tokens: dict[str, str]) -> dict[str, str]:
        """保证每个固定来源有独立的调用令牌。"""
        if not tokens or any(len(v) < 32 for v in tokens.values()) or len(set(tokens.values())) != len(tokens):
            raise ValueError("来源令牌必须唯一且至少 32 位")
        return tokens
