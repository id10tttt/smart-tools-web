#!/usr/bin/env bash
set -euo pipefail

# 生成 FastAPI 专用 2048 位 RSA 密钥对（文件名与口令保护方式参考 ERP）
# 用法：
#   ./generate_keys.sh           # 若已存在则跳过，避免误覆盖生产密钥
#   ./generate_keys.sh --force   # 强制重新生成覆盖

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
PRIVATE_KEY="${SCRIPT_DIR}/private_key.pem"
PUBLIC_KEY="${SCRIPT_DIR}/public_key.pem"
FORCE=false

if [[ "${1:-}" == "--force" ]]; then
  FORCE=true
fi

if [[ -f "${PRIVATE_KEY}" && "${FORCE}" != "true" ]]; then
  echo "私钥已存在：${PRIVATE_KEY}（如需重新生成请传入 --force）"
  exit 0
fi

# 若环境变量未显式设置 RSA_ENCRYPT_PWD，尝试从 backend/.env 读取
if [[ -z "${RSA_ENCRYPT_PWD:-}" && -f "${BACKEND_DIR}/.env" ]]; then
  ENV_PWD="$(grep -E '^RSA_ENCRYPT_PWD=' "${BACKEND_DIR}/.env" | tail -n 1 | cut -d'=' -f2- | sed -e "s/^['\"]//" -e "s/['\"]$//")"
  if [[ -n "${ENV_PWD}" ]]; then
    export RSA_ENCRYPT_PWD="${ENV_PWD}"
  fi
fi

if ! command -v openssl >/dev/null 2>&1; then
  echo "错误：未找到 openssl 命令，请先安装 openssl。" >&2
  exit 1
fi

if [[ -n "${RSA_ENCRYPT_PWD:-}" ]]; then
  echo "正在使用 RSA_ENCRYPT_PWD 生成加密保护的 2048 位 RSA 私钥..."
  openssl genrsa -aes256 -passout env:RSA_ENCRYPT_PWD -out "${PRIVATE_KEY}" 2048 2>/dev/null
  openssl rsa -in "${PRIVATE_KEY}" -passin env:RSA_ENCRYPT_PWD -pubout -out "${PUBLIC_KEY}" 2>/dev/null
else
  echo "正在生成 2048 位 RSA 密钥对（无口令，如需加密私钥请设置 RSA_ENCRYPT_PWD 后加 --force 重生成）..."
  openssl genrsa -out "${PRIVATE_KEY}" 2048 2>/dev/null
  openssl rsa -in "${PRIVATE_KEY}" -pubout -out "${PUBLIC_KEY}" 2>/dev/null
fi

chmod 644 "${PUBLIC_KEY}"
# 若在 Linux 且需要更严格权限，可按容器 UID 65534 设为只读：chown 65534:65534 private_key.pem && chmod 400 private_key.pem
chmod 644 "${PRIVATE_KEY}"

echo "生成完成："
echo "  私钥: ${PRIVATE_KEY}"
echo "  公钥: ${PUBLIC_KEY}"
