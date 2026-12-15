# Giggle Software Portal & iOS Developer Docs (`smart-tools-web`)

Giggle 全平台软件官方下载门户、使用手册与 **iOS 批量激活 / 重置 / 锁与原装检测技术文档**，基于 React + TypeScript + Vite + Tailwind CSS 构建，纯静态产物部署。

在线站点：<https://apps.giggletrade.com>

---

## 核心技术文档：iOS 批量激活、重置与深度检测

本项目内置完整的 iOS 批量质检工程文档与可直接运行的 **原生 `libimobiledevice` (Bash)**、**`pymobiledevice3` (Bash)** 及 **Python** 三套脚本实现（支持 7 种语言切换）：

### 1. 批量无交互激活与重置

- **无交互设备激活与 Wi-Fi 描述文件推送**（`/api/device-activation`）
  - **Apple Albert 激活**：优先通过 `com.apple.mobileactivationd` 的 Tunnel1 Session DRM 握手向 Apple Albert 服务完成激活（旧机型自动回退 lockdown `Activate`）；若返回 `Content-Type: application/x-buddyml` 则立即判定存在 iCloud 激活锁并中止。
  - **预设语言与时区**：通过 lockdown 写入 `language`、`locale` 与 `timezone`，避免设备停留在欢迎页语言选择界面。
  - **自动推送 Wi-Fi 描述文件**：通过 `MobileConfigService` 下发 `auto_join=True` 的 Wi-Fi 描述文件，自动处理激活后瞬态 `4099` / `profiled invalidated` 异常并退避重试。
  - **跳过全部 49 项设置向导**：通过 `MCInstall` 写入 `CloudConfiguration`（`ConfigurationSource=2` + 49 项 `SkipSetup` 清单）与完成标记，并广播 Darwin 通知直接进入主屏幕，无需重启设备。
  - **SpringBoard 后置校验**：连接 `SpringBoardServices` 并回读 `com.apple.purplebuddy/SetupDone`，确保设备已真正进入桌面。
- **批量设备重置与抹除（EraseDevice）**（`/api/device-reset`）
  - 通过 `MCInstall` 服务下发 `EraseDevice` 指令，免手动操作快速还原所有内容和设置。
  - 支持 `PreserveDataPlan`（保留 eSIM / 蜂窝套餐）与 `DisallowProximitySetup`（禁用“使用附近 iPhone 快速设置”弹窗）参数配置。

### 2. iCloud / MDM / OEM 原装检测

- **iCloud 激活锁检测（FMI）**（`/api/icloud-detection`）
  - **已激活设备**：读取 lockdown 域 `com.apple.fmip` 的 `IsAssociated` 状态，判断本机是否已关联“查找我的 iPhone”。
  - **未激活（Hello 界面）设备**：发起**只读** Apple Albert DRM 探测，依据响应头 `Content-Type: application/x-buddyml`（有锁，含脱敏 Apple ID 提示）与 `text/xml`（无锁）进行权威判定；不回写激活票据，设备保持原 Hello 状态不被修改。
- **MDM 监管锁与 DEP 配置检测**（`/api/mdm-detection`）
  - 综合核查 `MCInstall GetCloudConfiguration`（`ConfigurationURL`、`IsSupervised`、`IsMandatory`、`IsMDMUnremovable`、`OrganizationName`）、`GetProfileList`（`PayloadType == com.apple.mdm`）以及 lockdown `com.apple.mobile.chaperone`（`DeviceIsChaperoned`）。
  - 精准区分企业 ABM/ASM DEP 锁（`ConfigurationSource=1` 或存在 `ConfigurationURL`）与本地批量激活写入的 `SkipSetup` 配置（`ConfigurationSource=2`），避免误报。
- **OEM 原装部件与维修记录检测**（`/api/oem-detection`）
  - 通过 `com.apple.mobile.diagnostics_relay`、实时 `IORegistry` 节点（`AppleSmartBattery`、`IOMobileFramebuffer` / `AppleCLCD`、`AppleH*CamIn` 等）与 `MobileGestalt` 采集电池（GasGauge 序列号、循环次数、设计/实际容量）、屏幕总成、前后摄像头模组、主板（MLB）及 Face ID（Pearl）/ Touch ID（Mesa）硬件信息。
  - 将实时部件序列号、原厂认证状态与出厂基线交叉比对，输出 `Match`（全原装匹配）或 `Repaired`（异常/维修部件清单）结论。

### 3. 质检报告 API 与设备映射字典

- **质检报告查询 API**（`/api/quickstart`、`/api/report-query`）：基于 2048-bit RSA（PKCS#1 v1.5 分块加密）与防重放时间戳的免登录质检报告查询接口及完整 Python 示例。
- **标准设备映射表**（`/api/device-mapping`、`/api/color-mapping`、`/api/region-mapping`）：涵盖 iPhone 硬件标识（BDID / Board / CPID）与 Device SKU、机身 Color Code 颜色字典、硬件型号与苹果销售地区码（如 `CH/A`、`LL/A`、`J/A`、`ZA/A`），支持在线检索、JSON 复制与 CSV 导出。

---

## 门户功能特性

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

内置多阶段 `Dockerfile`（Node 构建 + 轻量 `nginx:stable-alpine` 运行时）与 `docker-compose.yml`，容器内已自带 `/manifests/desktop.json`、`/manifests/android.json` 腾讯 COS 清单反代、OMS 质检报告接口反代与 `/healthz` 健康检查。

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
