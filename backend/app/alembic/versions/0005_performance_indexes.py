"""add performance indexes for device listings, attachments, inspection items and request logs

Revision ID: 0005_performance_indexes
Revises: 0004_devices_unique_imei
Create Date: 2026-12-25 22:45:00
"""

from typing import Sequence, Union

from alembic import op

revision: str = "0005_performance_indexes"
down_revision: Union[str, None] = "0004_devices_unique_imei"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """幂等补充高频列表排序、过滤与关联查询所需的 PostgreSQL 索引（含部分索引与 JSONB 表达式索引）。"""
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_devices_created_id "
        "ON devices (created_at DESC, id DESC)"
    )
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_devices_latest_grade "
        "ON devices (latest_grade) WHERE latest_grade IS NOT NULL"
    )
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_devices_latest_inspection_id "
        "ON devices (latest_inspection_id) WHERE latest_inspection_id IS NOT NULL"
    )
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_attachment_active_captured "
        "ON device_attachments (captured_at DESC, id DESC) WHERE deleted_at IS NULL"
    )
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_attachment_active_category_captured "
        "ON device_attachments (category, captured_at DESC, id DESC) WHERE deleted_at IS NULL"
    )
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_attachment_active_classification "
        "ON device_attachments ((extra_metadata ->> 'classification'), captured_at DESC, id DESC) "
        "WHERE deleted_at IS NULL"
    )
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_request_logs_method_created "
        "ON api_request_logs (method, created_at DESC, id DESC)"
    )
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_request_logs_source_created "
        "ON api_request_logs (source, created_at DESC, id DESC) WHERE source IS NOT NULL"
    )
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_inspection_items_order "
        "ON device_inspection_items (inspection_id, sequence)"
    )


def downgrade() -> None:
    """移除 0005 补充的性能索引。"""
    op.execute("DROP INDEX IF EXISTS ix_inspection_items_order")
    op.execute("DROP INDEX IF EXISTS ix_request_logs_source_created")
    op.execute("DROP INDEX IF EXISTS ix_request_logs_method_created")
    op.execute("DROP INDEX IF EXISTS ix_attachment_active_classification")
    op.execute("DROP INDEX IF EXISTS ix_attachment_active_category_captured")
    op.execute("DROP INDEX IF EXISTS ix_attachment_active_captured")
    op.execute("DROP INDEX IF EXISTS ix_devices_latest_inspection_id")
    op.execute("DROP INDEX IF EXISTS ix_devices_latest_grade")
    op.execute("DROP INDEX IF EXISTS ix_devices_created_id")
