"""add device model/product/color mapping tables synced from ERP

Revision ID: 0007_device_mapping_tables
Revises: 0006_device_stats_indexes
Create Date: 2026-12-29 10:00:00
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0007_device_mapping_tables"
down_revision: Union[str, None] = "0006_device_stats_indexes"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """创建设备型号、容量产品与颜色映射表（单版本全量同步自 ERP）。"""
    op.create_table(
        "device_model_mappings",
        sa.Column("id", sa.BigInteger(), primary_key=True),
        sa.Column("device_sku", sa.Text(), nullable=False),
        sa.Column("marketing_name", sa.Text(), nullable=True),
        sa.Column("display_name", sa.Text(), nullable=True),
        sa.Column("series", sa.Text(), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        if_not_exists=True,
    )
    op.execute(
        "CREATE UNIQUE INDEX IF NOT EXISTS uq_device_model_mappings_device_sku "
        "ON device_model_mappings (device_sku)"
    )

    op.create_table(
        "device_product_mappings",
        sa.Column("id", sa.BigInteger(), primary_key=True),
        sa.Column("device_sku", sa.Text(), nullable=False),
        sa.Column("storage", sa.Text(), nullable=False),
        sa.Column("storage_label", sa.Text(), nullable=True),
        sa.Column("sku", sa.Text(), nullable=True),
        sa.Column("default_code", sa.Text(), nullable=True),
        sa.Column("product_name", sa.Text(), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        if_not_exists=True,
    )
    op.execute(
        "CREATE UNIQUE INDEX IF NOT EXISTS uq_device_product_mappings_sku_storage "
        "ON device_product_mappings (device_sku, storage)"
    )

    op.create_table(
        "device_color_mappings",
        sa.Column("id", sa.BigInteger(), primary_key=True),
        sa.Column("device_sku", sa.Text(), nullable=False),
        sa.Column("color_code", sa.Text(), nullable=False),
        sa.Column("color", sa.Text(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        if_not_exists=True,
    )
    op.execute(
        "CREATE UNIQUE INDEX IF NOT EXISTS uq_device_color_mappings_sku_code "
        "ON device_color_mappings (device_sku, color_code)"
    )


def downgrade() -> None:
    """删除设备型号、容量产品与颜色映射表。"""
    op.execute("DROP INDEX IF EXISTS uq_device_color_mappings_sku_code")
    op.drop_table("device_color_mappings")
    op.execute("DROP INDEX IF EXISTS uq_device_product_mappings_sku_storage")
    op.drop_table("device_product_mappings")
    op.execute("DROP INDEX IF EXISTS uq_device_model_mappings_device_sku")
    op.drop_table("device_model_mappings")
