"""add unique partial indexes on devices.imei and devices.imei2

Revision ID: 0004_devices_unique_imei
Revises: 0003_request_log_body
Create Date: 2026-12-25 22:10:00
"""

from typing import Sequence, Union

from alembic import op

revision: str = "0004_devices_unique_imei"
down_revision: Union[str, None] = "0003_request_log_body"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """为 devices.imei 与 devices.imei2 幂等创建 PostgreSQL 部分唯一索引，保证非空 IMEI 全局唯一。"""
    op.execute(
        "CREATE UNIQUE INDEX IF NOT EXISTS uq_devices_imei "
        "ON devices (imei) WHERE imei IS NOT NULL"
    )
    op.execute(
        "CREATE UNIQUE INDEX IF NOT EXISTS uq_devices_imei2 "
        "ON devices (imei2) WHERE imei2 IS NOT NULL"
    )


def downgrade() -> None:
    """移除 devices.imei 与 devices.imei2 的部分唯一索引。"""
    op.execute("DROP INDEX IF EXISTS uq_devices_imei2")
    op.execute("DROP INDEX IF EXISTS uq_devices_imei")
