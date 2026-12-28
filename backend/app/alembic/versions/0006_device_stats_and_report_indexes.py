"""add indexes for device daily stats and has_report filtering

Revision ID: 0006_device_stats_and_report_indexes
Revises: 0005_performance_indexes
Create Date: 2026-12-28 18:45:00
"""

from typing import Sequence, Union

from alembic import op

revision: str = "0006_device_stats_and_report_indexes"
down_revision: Union[str, None] = "0005_performance_indexes"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """幂等补充今日/昨日激活质检统计及有报告设备筛选所需的索引。"""
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_devices_has_report_created_id "
        "ON devices (created_at DESC, id DESC) WHERE latest_inspection_id IS NOT NULL"
    )
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_snapshots_activation_captured "
        "ON device_snapshots (captured_at DESC, device_id) "
        "WHERE event_type IN ('activation', 'device_read')"
    )
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_inspections_completed_device "
        "ON device_inspections (completed_at DESC, device_id)"
    )


def downgrade() -> None:
    """移除 0006 补充的统计与筛选索引。"""
    op.execute("DROP INDEX IF EXISTS ix_inspections_completed_device")
    op.execute("DROP INDEX IF EXISTS ix_snapshots_activation_captured")
    op.execute("DROP INDEX IF EXISTS ix_devices_has_report_created_id")
