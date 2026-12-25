"""add request_body to api_request_logs

Revision ID: 0003_request_log_body
Revises: 0002_vpp_schema
Create Date: 2026-12-25 14:10:00
"""

from typing import Sequence, Union

from alembic import op

revision: str = "0003_request_log_body"
down_revision: Union[str, None] = "0002_vpp_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """为 api_request_logs 幂等新增 request_body 字段，保存脱敏后的请求体详情。"""
    op.execute("ALTER TABLE api_request_logs ADD COLUMN IF NOT EXISTS request_body TEXT")


def downgrade() -> None:
    """移除 api_request_logs.request_body 字段。"""
    op.execute("ALTER TABLE api_request_logs DROP COLUMN IF EXISTS request_body")
