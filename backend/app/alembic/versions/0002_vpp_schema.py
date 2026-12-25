"""add vpp tables

Revision ID: 0002_vpp_schema
Revises: 0001_initial_schema
Create Date: 2026-12-25 11:30:00
"""

from typing import Sequence, Union

from alembic import op

from app.models import Base

revision: str = "0002_vpp_schema"
down_revision: Union[str, None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """幂等创建 VPP 业务表（vpp_locations/vpp_apps/vpp_tasks/vpp_licenses/vpp_webhook_events）。"""
    Base.metadata.create_all(bind=op.get_bind(), checkfirst=True)


def downgrade() -> None:
    """按外键依赖倒序删除 VPP 业务表。"""
    op.drop_table("vpp_webhook_events")
    op.drop_table("vpp_licenses")
    op.drop_table("vpp_tasks")
    op.drop_table("vpp_apps")
    op.drop_table("vpp_locations")
