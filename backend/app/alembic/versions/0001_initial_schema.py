"""initial schema

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-22 15:55:00
"""

from typing import Sequence, Union

from alembic import op

from app.models import Base

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """幂等创建当前全量业务表（对新库全量建表，对旧库仅补齐缺失表）。"""
    Base.metadata.create_all(bind=op.get_bind(), checkfirst=True)


def downgrade() -> None:
    """为防止误删生产设备数据，初始版本不自动 drop 全表。"""
    pass
