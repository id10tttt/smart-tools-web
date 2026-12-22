"""内部控制台 JWT 签发与校验。"""

from datetime import UTC, datetime, timedelta
from typing import Optional

import jwt


def issue_console_jwt(secret: str, username: str, display_name: str, expire_seconds: int) -> tuple[str, int]:
    """为通过账号鉴权的控制台用户签发短期会话 JWT。"""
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
