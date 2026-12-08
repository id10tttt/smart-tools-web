# Giggle Software Downloads Portal (`smart-tools-web`)

Giggle 全平台软件官方下载门户，基于 React + TypeScript + Vite + Tailwind CSS 构建，纯静态产物部署，无需独立后端服务。

## 功能特性

- **实时同步腾讯 COS 发版清单**：自动读取桌面端 `latest/manifest.json` 与 Android PDA `android/release/latest/manifest.json`，展示最新版本号、发布时间、安装程序 / ZIP 下载链接及一键复制 SHA-256。
- **智能设备识别**：自动识别访问者的操作系统与芯片架构（macOS Apple Silicon / Intel、Windows、Linux、Android、iOS），首屏给出最匹配的下载按钮。
- **多语言国际化（7 种语言）**：支持 English、简体中文、繁體中文、日本語、Français、Español、Italiano，首次访问自动匹配浏览器语言，支持手动切换与本地记忆。
- **iOS App Store 区域自适应**：根据访问者区域自动匹配对应的 App Store 商店链接（如 US / JP / FR / ES / IT / TW / HK），并在检测到中国大陆区域或简体中文时自动指向美区（US）并展示非大陆 Apple ID 提示。
- **深色科技风 + 亮暗主题切换**：默认深色科技风，支持一键切换亮/暗模式。
- **PDA / iOS 扫码下载**：内置 SVG 二维码生成，并针对微信内置浏览器提供系统浏览器打开提示。

## 本地开发

```bash
npm install
npm run dev
```

开发模式下 `vite.config.ts` 已自动将 `/manifests/desktop.json` 和 `/manifests/android.json` 代理至腾讯 COS，启动后可直接查看真实版本数据。

## Docker 部署（推荐）

内置多阶段 `Dockerfile`（Node 构建 + 轻量 `nginx:1.27-alpine` 运行时）与 `docker-compose.yml`，容器内已自带 `/manifests/desktop.json`、`/manifests/android.json` 腾讯 COS 清单反代与 `/healthz` 健康检查。

```bash
# 构建并后台启动（默认映射宿主机 8173 -> 容器 80）
docker compose up -d --build

# 自定义端口或 COS 域名启动
PORT=8173 COS_HOST=giggletrade-1257877234.cos.ap-hongkong.myqcloud.com docker compose up -d --build
```

宿主机外层 Nginx（域名 `apps.giggletrade.com`）可直接参考 `nginx.conf.example`，将流量反代至 `http://127.0.0.1:8173`：

```nginx
location / {
    proxy_pass http://127.0.0.1:8173;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

## 纯静态生产构建与部署

```bash
npm run build
```

构建生成的纯静态文件位于 `dist/` 目录，参考 `nginx.conf.example` 配置 Nginx 静态目录与清单反代即可上线。若直接托管在腾讯 COS 静态网站，可在 `.env` 中配置 `VITE_DESKTOP_MANIFEST_URL` 和 `VITE_ANDROID_MANIFEST_URL` 后重新构建。
