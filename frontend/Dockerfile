ARG NODE_IMAGE=node:22-alpine
ARG NGINX_IMAGE=nginx:stable-alpine

# 阶段 1：构建静态资源
FROM ${NODE_IMAGE} AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# 阶段 2：轻量 Nginx 运行时
FROM ${NGINX_IMAGE}

# 仅替换 COS_HOST、OMS_API_HOST 和 BACKEND_API_HOST，避免误替换 Nginx 内置的 $uri / $host 变量
ENV COS_HOST=giggletrade-1257877234.cos.ap-hongkong.myqcloud.com
ENV OMS_API_HOST=oms.gigglefone.com
ENV BACKEND_API_HOST=api:8000
ENV NGINX_ENVSUBST_FILTER="COS_HOST|OMS_API_HOST|BACKEND_API_HOST"

COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1
