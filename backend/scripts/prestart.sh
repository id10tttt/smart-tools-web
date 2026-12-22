#!/usr/bin/env bash
set -euo pipefail

echo "[prestart] 检查数据库连接..."
python -m app.prestart

echo "[prestart] 执行 Alembic 数据库迁移..."
alembic upgrade head

echo "[prestart] 数据库初始化与迁移完成。"
