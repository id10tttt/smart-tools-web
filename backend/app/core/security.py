"""内部调用方令牌与控制台 JWT 校验。"""

import secrets
from datetime import UTC, datetime, timedelta
from typing import Optional

import jwt


def resolve_source(credentials: str, tokens: dict[str, str]) -> Optional[str]:
    """按固定令牌识别调用来源，未命中时返回空值。"""
    for source, token in tokens.items():
        if secrets.compare_digest(credentials.encode(), token.encode()):
            return source
    return None


def issue_console_jwt(secret: str, username: str, display_name: str, expire_seconds: int) -> tuple[str, int]:
    """为通过 ERP 鉴权的内部控制台用户签发短期会话 JWT。"""
    now = datetime.now(UTC)
    exp = now + timedelta(seconds=expire_seconds)
    payload = {
        "sub": username,
        "name": display_name or username,
        "role": "console",
        "iat": int(now.timestamp()),
        "exp": int(exp.timestamp()),
    }
    token = jwt.encode(payload, secret, algorithm="HS256")
    return token, expire_seconds


def verify_console_jwt(secret: str, token: str) -> Optional[dict]:
    """校验内部控制台 JWT，无效或过期返回 None。"""
    try:
        payload = jwt.decode(token, secret, algorithms=["HS256"])
    except jwt.PyJWTError:
        return None
    if payload.get("role") != "console" or not payload.get("sub"):
        return None
    return payload
