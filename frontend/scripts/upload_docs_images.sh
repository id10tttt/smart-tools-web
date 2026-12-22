#!/usr/bin/env bash

set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd -- "${SCRIPT_DIR}/.." && pwd)"
DOCS_ASSETS_DIR="${DOCS_ASSETS_DIR:-${PROJECT_ROOT}/docs-assets}"
COS_PREFIX="${COS_PREFIX:-docs}"

# 优先使用本仓库 .env，其次复用同级 smart-tools/scripts/.env 中的 COS 配置
if [[ -n "${COS_ENV_FILE:-}" ]]; then
  ENV_FILE="${COS_ENV_FILE}"
elif [[ -f "${PROJECT_ROOT}/.env" ]] && grep -q '^COS_SECRET_ID=' "${PROJECT_ROOT}/.env"; then
  ENV_FILE="${PROJECT_ROOT}/.env"
elif [[ -f "${PROJECT_ROOT}/../smart-tools/scripts/.env" ]]; then
  ENV_FILE="${PROJECT_ROOT}/../smart-tools/scripts/.env"
else
  echo "错误: 找不到包含 COS 配置的 .env 文件，可通过 COS_ENV_FILE 指定" >&2
  exit 1
fi

# 如系统 PATH 中没有 aws，尝试激活 smart-tools Conda 环境
if ! command -v aws >/dev/null 2>&1; then
  LOCAL_CONDA_SH="${PROJECT_ROOT}/../smart-tools/scripts/local_conda.sh"
  if [[ -f "${LOCAL_CONDA_SH}" ]]; then
    # shellcheck disable=SC1090
    source "${LOCAL_CONDA_SH}"
    activate_local_conda smart-tools
  fi
fi

command -v aws >/dev/null 2>&1 || { echo "错误: 缺少必需命令 aws" >&2; exit 1; }
[[ -d "${DOCS_ASSETS_DIR}" ]] || { echo "错误: 找不到文档图片目录: ${DOCS_ASSETS_DIR}" >&2; exit 1; }

set -a
# shellcheck disable=SC1090
source "${ENV_FILE}"
set +a

for var_name in COS_SECRET_ID COS_SECRET_KEY COS_REGION COS_BUCKET; do
  [[ -n "${!var_name:-}" ]] || { echo "错误: ${ENV_FILE} 缺少配置 ${var_name}" >&2; exit 1; }
done

export AWS_ACCESS_KEY_ID="${COS_SECRET_ID}"
export AWS_SECRET_ACCESS_KEY="${COS_SECRET_KEY}"
export AWS_DEFAULT_REGION="${COS_REGION}"
COS_ENDPOINT_URL="${COS_ENDPOINT_URL:-https://cos.${COS_REGION}.myqcloud.com}"
COS_PUBLIC_BASE_URL="${COS_PUBLIC_BASE_URL:-https://${COS_BUCKET}.cos.${COS_REGION}.myqcloud.com}"

COS_UPLOAD_WORKERS="${COS_UPLOAD_WORKERS:-24}"

TEMP_DIR="$(mktemp -d)"
trap 'rm -rf -- "${TEMP_DIR}"' EXIT
export AWS_CONFIG_FILE="${TEMP_DIR}/aws-config"
aws configure set default.s3.addressing_style virtual
aws configure set default.s3.max_concurrent_requests "${COS_UPLOAD_WORKERS}"

FILE_COUNT="$(find "${DOCS_ASSETS_DIR}" -type f \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' -o -iname '*.webp' -o -iname '*.svg' -o -iname '*.mp4' -o -iname '*.webm' \) | wc -l | tr -d '[:space:]')"

if [[ "${FILE_COUNT}" -eq 0 ]]; then
  echo "未在 ${DOCS_ASSETS_DIR} 中找到可上传的资源" >&2
  exit 1
fi

DEST_URI="s3://${COS_BUCKET}/${COS_PREFIX%/}/"
echo "正在并发批量上传 ${FILE_COUNT} 个文档资源到 COS (${DEST_URI}, max_concurrent_requests=${COS_UPLOAD_WORKERS}) ..."

aws s3 cp "${DOCS_ASSETS_DIR%/}/" "${DEST_URI}" \
  --recursive \
  --exclude "*" \
  --include "*.jpg" \
  --include "*.jpeg" \
  --include "*.png" \
  --include "*.webp" \
  --include "*.svg" \
  --include "*.mp4" \
  --include "*.webm" \
  --include "*.JPG" \
  --include "*.JPEG" \
  --include "*.PNG" \
  --include "*.WEBP" \
  --include "*.SVG" \
  --include "*.MP4" \
  --include "*.WEBM" \
  --cache-control "public, no-cache, must-revalidate" \
  --endpoint-url "${COS_ENDPOINT_URL}" \
  --only-show-errors

echo "全部 ${FILE_COUNT} 个文档资源批量上传完成！公网前缀: ${COS_PUBLIC_BASE_URL%/}/${COS_PREFIX%/}/"
