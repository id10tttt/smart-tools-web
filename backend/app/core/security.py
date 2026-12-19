"""内部调用方令牌校验。"""

import secrets
from typing import Optional


def resolve_source(credentials: str, tokens: dict[str, str]) -> Optional[str]:
    """按固定令牌识别调用来源，未命中时返回空值。"""
    for source, token in tokens.items():
        if secrets.compare_digest(credentials.encode(), token.encode()):
            return source
    return None
