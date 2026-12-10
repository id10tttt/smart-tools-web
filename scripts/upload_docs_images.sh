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

TEMP_DIR="$(mktemp -d)"
trap 'rm -rf -- "${TEMP_DIR}"' EXIT
export AWS_CONFIG_FILE="${TEMP_DIR}/aws-config"
aws configure set default.s3.addressing_style virtual

content_type_for() {
  case "${1##*.}" in
    jpg|jpeg|JPG|JPEG) echo "image/jpeg" ;;
    png|PNG) echo "image/png" ;;
    webp|WEBP) echo "image/webp" ;;
    svg|SVG) echo "image/svg+xml" ;;
    mp4|MP4) echo "video/mp4" ;;
    webm|WEBM) echo "video/webm" ;;
    *) echo "application/octet-stream" ;;
  esac
}

FILES=()
while IFS= read -r -d '' file_path; do
  FILES+=("${file_path}")
done < <(find "${DOCS_ASSETS_DIR}" -type f \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' -o -iname '*.webp' -o -iname '*.svg' -o -iname '*.mp4' -o -iname '*.webm' \) -print0 | sort -z)

if [[ ${#FILES[@]} -eq 0 ]]; then
  echo "未在 ${DOCS_ASSETS_DIR} 中找到可上传的图片" >&2
  exit 1
fi

echo "正在上传 ${#FILES[@]} 张文档图片到 COS (${COS_BUCKET}/${COS_PREFIX}/) ..."

FAILED=0
for file_path in "${FILES[@]}"; do
  rel_path="${file_path#${DOCS_ASSETS_DIR}/}"
  object_key="${COS_PREFIX%/}/${rel_path}"
  ctype="$(content_type_for "${file_path}")"
  local_size="$(wc -c < "${file_path}")"
  local_size="${local_size//[[:space:]]/}"

  aws s3api put-object \
    --bucket "${COS_BUCKET}" \
    --key "${object_key}" \
    --body "${file_path}" \
    --content-type "${ctype}" \
    --cache-control "public, max-age=604800" \
    --endpoint-url "${COS_ENDPOINT_URL}" >/dev/null

  remote_size="$(aws s3api head-object \
    --bucket "${COS_BUCKET}" \
    --key "${object_key}" \
    --endpoint-url "${COS_ENDPOINT_URL}" \
    --query ContentLength \
    --output text)"
  remote_size="${remote_size//[[:space:]]/}"

  if [[ "${local_size}" != "${remote_size}" ]]; then
    echo "校验失败: ${object_key} (local=${local_size}, remote=${remote_size})" >&2
    FAILED=1
  else
    echo "  ✓ ${COS_PUBLIC_BASE_URL%/}/${object_key}"
  fi
done

if [[ "${FAILED}" -ne 0 ]]; then
  echo "错误: 部分图片上传校验失败" >&2
  exit 1
fi

echo "全部 ${#FILES[@]} 张文档图片上传并校验通过！"
