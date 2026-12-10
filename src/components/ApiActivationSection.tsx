import { useState } from 'react'
import { AlertTriangle, Check, Copy, Terminal, Wifi } from 'lucide-react'
import { apiActivationCopy } from '../i18n/apiActivation'
import type { Locale } from '../i18n/types'

export type ActivationSectionType = 'device-activation' | 'device-reset'

interface ApiActivationSectionProps {
  section: ActivationSectionType
  locale: Locale
}

const INSTALL_DEPS_CMD = `# 方式 A：原生 C 工具链 (libimobiledevice + libideviceactivation)
brew install libimobiledevice libideviceactivation   # macOS
# sudo apt install libimobiledevice-utils libideviceactivation-utils  # Debian/Ubuntu

# 方式 B：Python 工具链 (pymobiledevice3，支持 MCInstall Wi-Fi 描述文件 / CloudConfiguration / EraseDevice)
pip install pymobiledevice3 requests`

const LIBIMOBILE_ACTIVATION_SCRIPT = `#!/usr/bin/env bash
set -euo pipefail

# 1. 列出已连接的 USB 设备 UDID
# idevice_id -l
UDID="\${1:?Usage: $0 <UDID> [WIFI_PROFILE.mobileconfig]}"
WIFI_PROFILE="\${2:-}"

# 2. 检查当前激活状态，未激活则调用 ideviceactivation 执行激活
STATE="$(ideviceactivation state -u "$UDID" 2>/dev/null || ideviceinfo -u "$UDID" -k ActivationState)"
echo "[*] Current ActivationState: $STATE"
if [[ "$STATE" != *"Activated"* ]]; then
  ideviceactivation activate -u "$UDID"
fi

# 3. 与设备建立配对（若尚未配对）
idevicepair -u "$UDID" pair || true

# 4. 推送 Wi-Fi .mobileconfig 描述文件（可选）
# 注：原生 libimobiledevice 未内置 MCInstall CLI，macOS 可配合 Apple Configurator (cfgutil)，
#     跨平台推荐使用 pymobiledevice3 profile install-wifi-profile
if [ -n "$WIFI_PROFILE" ] && command -v cfgutil >/dev/null 2>&1; then
  ECID="$(ideviceinfo -u "$UDID" -k UniqueChipID)"
  cfgutil --ecid "$ECID" install-profile "$WIFI_PROFILE"
fi

# 5. 广播 Setup Assistant 退出通知（无需重启设备）
idevicenotificationproxy -u "$UDID" post \\
  com.apple.purplebuddy.setupdone \\
  com.apple.purplebuddy.setupexited \\
  BYSetupAssistantFinishedDarwinNotification

echo "[+] libimobiledevice activation finished for $UDID"`

const BASH_ACTIVATION_SCRIPT = `#!/usr/bin/env bash
set -euo pipefail

# 1. 查看已连接设备的 UDID（可选）
# pymobiledevice3 usbmux list
UDID="\${1:?Usage: $0 <UDID> [WIFI_SSID] [WIFI_PASSWORD]}"
WIFI_SSID="\${2:-}"
WIFI_PASSWORD="\${3:-}"

# 2. 检查当前激活状态，未激活则执行无交互激活
STATE="$(pymobiledevice3 activation state --udid "$UDID" | tr -d '\\r\\n')"
echo "[*] Current ActivationState: $STATE"
if [ "$STATE" != "Activated" ]; then
  pymobiledevice3 activation activate --udid "$UDID" --now
fi

# 3. 预设系统语言、地区并关闭 Wi-Fi usbmux 无线连接
pymobiledevice3 lockdown language --udid "$UDID" zh-Hans
pymobiledevice3 lockdown locale --udid "$UDID" zh_CN
pymobiledevice3 lockdown wifi-connections --udid "$UDID" off

# 4. 推送自动加入的 Wi-Fi 描述文件（无密码时将 WPA 改为 NONE）
if [ -n "$WIFI_SSID" ]; then
  ENC_TYPE="WPA"
  [ -z "$WIFI_PASSWORD" ] && ENC_TYPE="NONE"
  pymobiledevice3 profile install-wifi-profile --udid "$UDID" "$ENC_TYPE" "$WIFI_SSID" "$WIFI_PASSWORD"
  # 校验已安装描述文件（PayloadDisplayName = "WiFi Profile For <SSID>"）
  pymobiledevice3 profile list --udid "$UDID"
fi

# 5. 生成 CloudConfiguration plist 并写入 MCInstall 以跳过设置向导
CLOUD_PLIST="$(mktemp /tmp/cloud-config.XXXXXX.plist)"
trap 'rm -f "$CLOUD_PLIST"' EXIT
cat > "$CLOUD_PLIST" <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>AllowPairing</key><true/>
  <key>CloudConfigurationUIComplete</key><true/>
  <key>ConfigurationSource</key><integer>2</integer>
  <key>ConfigurationWasApplied</key><true/>
  <key>IsMDMUnremovable</key><false/>
  <key>IsMandatory</key><false/>
  <key>IsMultiUser</key><false/>
  <key>IsSupervised</key><false/>
  <key>PostSetupProfileWasInstalled</key><true/>
  <key>SkipSetup</key>
  <array>
    <string>Location</string><string>Restore</string><string>SIMSetup</string>
    <string>Android</string><string>AppleID</string><string>IntendedUser</string>
    <string>TOS</string><string>Siri</string><string>ScreenTime</string>
    <string>Diagnostics</string><string>SoftwareUpdate</string><string>Passcode</string>
    <string>Biometric</string><string>Payment</string><string>Zoom</string>
    <string>DisplayTone</string><string>MessagingActivationUsingPhoneNumber</string>
    <string>HomeButtonSensitivity</string><string>CloudStorage</string>
    <string>TapToSetup</string><string>Keyboard</string><string>PreferredLanguage</string>
    <string>SpokenLanguage</string><string>WatchMigration</string><string>OnBoarding</string>
    <string>Privacy</string><string>AppStore</string><string>Safety</string>
    <string>Welcome</string><string>RestoreCompleted</string><string>UpdateCompleted</string>
    <string>WiFi</string><string>Display</string><string>Tone</string>
    <string>LanguageAndLocale</string><string>TouchID</string><string>TrueToneDisplay</string>
    <string>Registration</string><string>DeviceToDeviceMigration</string>
    <string>UnlockWithWatch</string><string>Accessibility</string><string>All</string>
    <string>ExpressLanguage</string><string>Language</string><string>Region</string>
    <string>DeviceProtection</string><string>Wallpaper</string>
    <string>Intelligence</string><string>CameraButton</string>
  </array>
</dict>
</plist>
EOF
pymobiledevice3 profile cloud-configuration --udid "$UDID" "$CLOUD_PLIST"

# 6. 广播 Setup Assistant 退出通知（无需重启设备）
pymobiledevice3 notification post --udid "$UDID" \\
  com.apple.purplebuddy.setupdone \\
  com.apple.purplebuddy.setupexited \\
  BYSetupAssistantFinishedDarwinNotification \\
  || pymobiledevice3 notification post --udid "$UDID" --insecure \\
    com.apple.purplebuddy.setupdone \\
    com.apple.purplebuddy.setupexited \\
    BYSetupAssistantFinishedDarwinNotification

echo "[+] Activation & skip-setup completed for $UDID"`

const PYTHON_ACTIVATION_SCRIPT = `import asyncio
import contextlib
import inspect
import plistlib
import re
import requests
from pymobiledevice3.exceptions import MobileActivationException
from pymobiledevice3.lockdown import create_using_usbmux
from pymobiledevice3.services.mobile_config import MobileConfigService
from pymobiledevice3.services.notification_proxy import NotificationProxyService
from pymobiledevice3.services.springboard import SpringBoardServicesService

ACTIVATION_URL = "https://albert.apple.com/deviceservices/deviceActivation"
DRM_HANDSHAKE_URL = "https://albert.apple.com/deviceservices/drmHandshake"
ACTIVATION_HEADERS = {
    "Accept": "application/xml",
    "User-Agent": "iOS Device Activator (MobileActivation-20 built on Jan 15 2012 at 19:07:28)",
    "Expect": "100-continue",
}

SKIP_SETUP_ITEMS = [
    "Location", "Restore", "SIMSetup", "Android", "AppleID", "IntendedUser",
    "TOS", "Siri", "ScreenTime", "Diagnostics", "SoftwareUpdate", "Passcode",
    "Biometric", "Payment", "Zoom", "DisplayTone",
    "MessagingActivationUsingPhoneNumber", "HomeButtonSensitivity",
    "CloudStorage", "TapToSetup", "Keyboard", "PreferredLanguage",
    "SpokenLanguage", "WatchMigration", "OnBoarding", "Privacy", "AppStore",
    "Safety", "Welcome", "RestoreCompleted", "UpdateCompleted", "WiFi",
    "Display", "Tone", "LanguageAndLocale", "TouchID", "TrueToneDisplay",
    "Registration", "DeviceToDeviceMigration", "UnlockWithWatch",
    "Accessibility", "All", "ExpressLanguage", "Language", "Region",
    "DeviceProtection", "Wallpaper", "Intelligence", "CameraButton",
]


async def maybe_await(val):
    return await val if inspect.isawaitable(val) else val


async def send_activation_cmd(lockdown, command: str, value=""):
    payload = {"Command": command}
    if value:
        payload["Value"] = value
    svc = await maybe_await(lockdown.start_lockdown_service("com.apple.mobileactivationd"))
    try:
        return await maybe_await(svc.send_recv_plist(payload))
    finally:
        await maybe_await(svc.close())


async def headless_activate(lockdown) -> None:
    """无交互激活：优先 Tunnel1 Session 握手，旧机型自动回退 lockdown Activate。"""
    try:
        state = (await send_activation_cmd(lockdown, "GetActivationStateRequest"))["Value"]
    except Exception:
        state = await maybe_await(lockdown.get_value(key="ActivationState"))
    if state == "Activated":
        return

    try:
        resp = await send_activation_cmd(lockdown, "CreateTunnel1SessionInfoRequest")
        if resp.get("Error") is not None:
            raise MobileActivationException(str(resp))
        blob, session_mode = resp["Value"], True
    except Exception:
        blob, session_mode = None, False

    if session_mode:
        hs_headers = {**ACTIVATION_HEADERS, "Content-Type": "application/x-apple-plist"}
        hs = requests.post(DRM_HANDSHAKE_URL, data=plistlib.dumps(blob), headers=hs_headers, timeout=20)
        info_resp = await send_activation_cmd(lockdown, "CreateTunnel1ActivationInfoRequest", hs.content)
        if info_resp.get("Error") is not None:
            raise MobileActivationException(str(info_resp))
        act_req = {"activation-info": plistlib.dumps(info_resp["Value"])}
    else:
        act_info = await maybe_await(lockdown.get_value(key="ActivationInfo"))
        act_req = {
            "InStoreActivation": False,
            "AppleSerialNumber": await maybe_await(lockdown.get_value(key="SerialNumber")),
            "activation-info": plistlib.dumps(act_info),
        }

    resp = requests.post(ACTIVATION_URL, data=act_req, headers=ACTIVATION_HEADERS, timeout=20)
    ctype = resp.headers.get("Content-Type", "")
    if ctype == "application/x-buddyml":
        raise MobileActivationException("Device is iCloud locked")
    if ctype != "text/xml":
        raise MobileActivationException(f"Unexpected content type: {ctype}")

    if session_mode:
        svc = await maybe_await(lockdown.start_lockdown_service("com.apple.mobileactivationd"))
        try:
            await maybe_await(svc.send_recv_plist({
                "Command": "HandleActivationInfoWithSessionRequest",
                "Value": resp.content,
                "ActivationResponseHeaders": dict(resp.headers),
            }))
        finally:
            await maybe_await(svc.close())
    else:
        record = plistlib.loads(resp.content)
        node = record.get("iphone-activation") or record.get("device-activation")
        req_fn = getattr(lockdown, "_request_async", None) or lockdown._request
        await maybe_await(req_fn("Activate", {"ActivationRecord": node.get("activation-record")}))

    await maybe_await(lockdown.set_value(True, key="ActivationStateAcknowledged"))


async def install_wifi_profile(lockdown, ssid: str, password: str = "") -> None:
    """推送自动加入 Wi-Fi 描述文件（遇 4099 / profiled 瞬态失效自动重试最多 3 次）。"""
    for attempt, delay in enumerate((1.0, 2.0, 0.0), start=1):
        mc = MobileConfigService(lockdown)
        try:
            await maybe_await(mc.install_wifi_profile(
                encryption_type="WPA" if password else "NONE",
                ssid=ssid,
                password=password,
                auto_join=True,
            ))
            return
        except Exception as exc:
            msg = str(exc).casefold()
            code_match = re.search(r"['\\"]ErrorCode['\\"]\\s*:\\s*(\\d+)", str(exc))
            transient = (code_match and int(code_match.group(1)) == 4099) or (
                "managedconfiguration.profiled" in msg and "invalidated" in msg
            )
            if attempt >= 3 or not transient:
                raise
            await asyncio.sleep(delay)
        finally:
            with contextlib.suppress(Exception):
                await maybe_await(mc.close())


async def activate_and_skip_setup(
    udid: str,
    language: str = "zh-Hans",
    locale: str = "zh_CN",
    timezone: str = "Asia/Shanghai",
    wifi_ssid: str = "",
    wifi_password: str = "",
    enable_wifi_connections: bool = False,
) -> dict:
    lockdown = await maybe_await(create_using_usbmux(serial=udid))
    try:
        # 1. 无交互激活
        await headless_activate(lockdown)

        # 2. 预设语言、地区、时区与 Wi-Fi usbmux 开关
        for fn, val in [("set_language", language), ("set_locale", locale), ("set_timezone", timezone)]:
            with contextlib.suppress(Exception):
                await maybe_await(getattr(lockdown, fn)(val))
        with contextlib.suppress(Exception):
            await maybe_await(lockdown.set_value(
                enable_wifi_connections, key="EnableWifiConnections", domain="com.apple.Accessibility"
            ))

        # 3. 推送 Wi-Fi 描述文件（可选）
        if wifi_ssid:
            await install_wifi_profile(lockdown, wifi_ssid, wifi_password)

        # 4. 通过 MCInstall 写入 CloudConfiguration 跳过设置向导
        mc = MobileConfigService(lockdown)
        try:
            with contextlib.suppress(Exception):
                await maybe_await(mc.hello())
            await maybe_await(mc.set_cloud_configuration({
                "AllowPairing": True,
                "CloudConfigurationUIComplete": True,
                "ConfigurationSource": 2,
                "ConfigurationWasApplied": True,
                "IsMDMUnremovable": False,
                "IsMandatory": False,
                "IsMultiUser": False,
                "IsSupervised": False,
                "PostSetupProfileWasInstalled": True,
                "SkipSetup": SKIP_SETUP_ITEMS,
            }))
            with contextlib.suppress(Exception):
                await maybe_await(mc.flush())
        finally:
            with contextlib.suppress(Exception):
                await maybe_await(mc.close())

        # 5. 写入完成标记并广播退出通知
        for key in ("ActivationStateAcknowledged", "iTunesHasConnected"):
            with contextlib.suppress(Exception):
                await maybe_await(lockdown.set_value(True, key=key))
        with contextlib.suppress(Exception):
            await maybe_await(lockdown.set_value(True, domain="com.apple.purplebuddy", key="SetupDone"))

        for insecure in (False, True):
            np = NotificationProxyService(lockdown, insecure=insecure)
            try:
                for name in (
                    "com.apple.purplebuddy.setupdone",
                    "com.apple.purplebuddy.setupexited",
                    "BYSetupAssistantFinishedDarwinNotification",
                ):
                    await maybe_await(np.notify_post(name))
                break
            except Exception:
                continue
            finally:
                with contextlib.suppress(Exception):
                    await maybe_await(np.close())

        # 6. 后置验证 SpringBoard 与 SetupDone
        sb = SpringBoardServicesService(lockdown)
        try:
            await maybe_await(sb.get_homescreen_icon_metrics())
            setup_done = await maybe_await(lockdown.get_value(domain="com.apple.purplebuddy", key="SetupDone"))
            return {"udid": udid, "activated": True, "setup_done": setup_done}
        finally:
            with contextlib.suppress(Exception):
                await maybe_await(sb.close())
    finally:
        with contextlib.suppress(Exception):
            await maybe_await(lockdown.close())


if __name__ == "__main__":
    result = asyncio.run(activate_and_skip_setup(
        udid="00008110-001234567890001E",
        wifi_ssid="Warehouse-5G",
        wifi_password="your-wifi-password",
    ))
    print(result)`

const LIBIMOBILE_ERASE_SCRIPT = `#!/usr/bin/env bash
set -euo pipefail

# 1. 获取目标设备 UDID
# idevice_id -l
UDID="\${1:?Usage: $0 <UDID>}"

# 方式 A（推荐，macOS）：通过 Apple Configurator CLI (cfgutil) 触发 MCInstall EraseDevice
# 不会重刷固件，速度最快，需先安装 Apple Configurator 并启用命令行工具
if command -v cfgutil >/dev/null 2>&1; then
  ECID="$(ideviceinfo -u "$UDID" -k UniqueChipID)"
  cfgutil --ecid "$ECID" erase
  exit 0
fi

# 方式 B（纯 libimobiledevice / idevicerestore）：完整抹除并刷机恢复最新系统
# 注意：-e 表示抹除所有数据（erase），需要下载对应 IPSW 固件
idevicerestore -e -u "$UDID"

# 常用辅助指令（重启 / 关机 / 进入恢复模式）：
# idevicediagnostics -u "$UDID" restart
# idevicediagnostics -u "$UDID" shutdown
# ideviceenterrecovery "$UDID"`

const BASH_ERASE_SCRIPT = `#!/usr/bin/env bash
set -euo pipefail

# 查看目标设备 UDID
# pymobiledevice3 usbmux list
UDID="\${1:?Usage: $0 <UDID>}"

# 触发设备抹除（默认保留 eSIM 套餐并禁用靠近快速设置）
pymobiledevice3 profile erase-device \\
  --udid "$UDID" \\
  --preserve-data-plan \\
  --disallow-proximity-setup

# 如需同时清除 eSIM 套餐，替换为：
# pymobiledevice3 profile erase-device --udid "$UDID" --no-preserve-data-plan --disallow-proximity-setup`

const PYTHON_ERASE_SCRIPT = `import asyncio
import contextlib
import inspect
from pymobiledevice3.exceptions import ConnectionTerminatedError
from pymobiledevice3.lockdown import create_using_usbmux
from pymobiledevice3.services.mobile_config import MobileConfigService


async def maybe_await(val):
    return await val if inspect.isawaitable(val) else val


async def erase_device(
    udid: str,
    preserve_data_plan: bool = True,
    disallow_proximity_setup: bool = True,
) -> dict:
    """通过 MCInstall 下发 EraseDevice 指令抹除指定 iOS 设备。"""
    lockdown = await maybe_await(create_using_usbmux(serial=udid))
    if not lockdown:
        raise RuntimeError(f"Unable to connect device: {udid}")

    service = MobileConfigService(lockdown)
    try:
        try:
            await maybe_await(service.erase_device(
                preserve_data_plan=preserve_data_plan,
                disallow_proximity_setup=disallow_proximity_setup,
            ))
        except AttributeError:
            # 兼容旧版 pymobiledevice3：直接发送原始 EraseDevice plist
            await maybe_await(service._send_recv({
                "RequestType": "EraseDevice",
                "PreserveDataPlan": preserve_data_plan,
                "DisallowProximitySetup": disallow_proximity_setup,
            }))
    except ConnectionTerminatedError:
        # 抹除请求生效后设备会立即断开 USB 连接，属于正常成功路径
        pass
    finally:
        with contextlib.suppress(Exception):
            await maybe_await(service.close())
        with contextlib.suppress(Exception):
            await maybe_await(lockdown.close())

    return {
        "device_id": udid,
        "erase_requested": True,
        "preserve_data_plan": preserve_data_plan,
        "disallow_proximity_setup": disallow_proximity_setup,
    }


if __name__ == "__main__":
    print(asyncio.run(erase_device("00008110-001234567890001E")))`

export function ApiActivationSection({ section, locale }: ApiActivationSectionProps) {
  const c = apiActivationCopy[locale]
  const [langTab, setLangTab] = useState<'libimobile' | 'bash' | 'python'>('libimobile')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev))
      }, 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  const isActivation = section === 'device-activation'
  const activeCode = isActivation
    ? langTab === 'libimobile'
      ? LIBIMOBILE_ACTIVATION_SCRIPT
      : langTab === 'bash'
        ? BASH_ACTIVATION_SCRIPT
        : PYTHON_ACTIVATION_SCRIPT
    : langTab === 'libimobile'
      ? LIBIMOBILE_ERASE_SCRIPT
      : langTab === 'bash'
        ? BASH_ERASE_SCRIPT
        : PYTHON_ERASE_SCRIPT

  const activeFilename = isActivation
    ? langTab === 'libimobile'
      ? 'activate_libimobile.sh'
      : langTab === 'bash'
        ? 'activate_pmd3.sh'
        : 'activate_ios.py'
    : langTab === 'libimobile'
      ? 'erase_libimobile.sh'
      : langTab === 'bash'
        ? 'erase_pmd3.sh'
        : 'erase_ios.py'

  const params = isActivation ? c.actParams : c.rstParams
  const notes = isActivation ? c.actNotes : c.rstNotes

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
          {c.groupTitle}
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-4xl dark:text-[#F5F5F7]">
          {isActivation ? c.actTitle : c.rstTitle}
        </h1>
        <p className="mt-3 text-sm leading-[1.7] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
          {isActivation ? c.actSubtitle : c.rstSubtitle}
        </p>
      </div>

      {/* Caution Banner for Erase */}
      {!isActivation && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#D70015]/25 bg-[#D70015]/[0.05] px-4 py-3.5 text-xs leading-relaxed text-[#1D1D1F] sm:text-sm dark:border-[#FF6961]/30 dark:bg-[#FF6961]/10 dark:text-[#F5F5F7]">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#D70015] dark:text-[#FF6961]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-[#D70015] dark:text-[#FF6961]">{c.rstWarningTitle}</p>
            <p className="mt-1 text-[#6E6E73] dark:text-[#A1A1A6]">{c.rstWarningBody}</p>
          </div>
        </div>
      )}

      {/* Prerequisites */}
      <div className="space-y-2.5">
        <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          {c.prereqTitle}
        </h2>
        <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6]">{c.prereqDesc}</p>
        <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-[#FAFAFC] dark:border-white/[0.1] dark:bg-[#161617]">
          <div className="flex items-center justify-between border-b border-black/[0.06] px-4 py-2 text-[11px] font-medium text-[#6E6E73] dark:border-white/[0.08] dark:text-[#A1A1A6]">
            <span className="font-mono">Shell</span>
            <button
              type="button"
              onClick={() => void handleCopy('deps', INSTALL_DEPS_CMD)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] text-[#6E6E73] transition-colors hover:bg-black/[0.06] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              {copiedKey === 'deps' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#34C759]" aria-hidden="true" />
                  <span>{c.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.copyCode}</span>
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs text-[#1D1D1F] sm:text-[13px] dark:text-[#F5F5F7]">
            <code>{INSTALL_DEPS_CMD}</code>
          </pre>
        </div>
      </div>

      {/* Activation 6-step pipeline OR Erase How It Works */}
      {isActivation ? (
        <>
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {c.actPipelineTitle}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {c.actSteps.map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border border-black/[0.08] bg-[#FAFAFC] p-4 dark:border-white/[0.1] dark:bg-[#161617]"
                >
                  <p className="font-mono text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    STEP {s.step}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {s.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                    {s.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-[#0071E3]/20 bg-[#0071E3]/[0.05] px-4 py-3.5 text-xs leading-relaxed text-[#1D1D1F] sm:text-sm dark:border-[#2997FF]/25 dark:bg-[#2997FF]/10 dark:text-[#F5F5F7]">
            <Wifi
              className="mt-0.5 h-4 w-4 shrink-0 text-[#0066CC] dark:text-[#2997FF]"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-[#0066CC] dark:text-[#2997FF]">{c.actWifiTitle}</p>
              <p className="mt-1 text-[#6E6E73] dark:text-[#A1A1A6]">{c.actWifiDesc}</p>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-2">
          <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            {c.rstHowTitle}
          </h2>
          <p className="text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
            {c.rstHowDesc}
          </p>
        </div>
      )}

      {/* Key Parameters Table */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          {c.paramsTitle}
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-black/[0.08] dark:border-white/[0.1]">
          <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
            <thead className="bg-[#FAFAFC] text-[#6E6E73] dark:bg-[#161617] dark:text-[#A1A1A6]">
              <tr>
                <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{c.colParam}</th>
                <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{c.colType}</th>
                <th className="whitespace-nowrap px-4 py-2.5 font-semibold">{c.colDefault}</th>
                <th className="px-4 py-2.5 font-semibold">{c.colDesc}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {params.map((p) => (
                <tr key={p.name}>
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {p.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[#6E6E73] dark:text-[#A1A1A6]">
                    {p.type}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[#0066CC] dark:text-[#2997FF]">
                    {p.def}
                  </td>
                  <td className="px-4 py-2.5 text-[#6E6E73] dark:text-[#A1A1A6]">{p.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bash / Python Code Tabs */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            {isActivation ? c.actScriptTitle : c.rstScriptTitle}
          </h2>
          <div
            role="tablist"
            className="inline-flex flex-wrap rounded-xl border border-black/[0.08] bg-[#FAFAFC] p-1 dark:border-white/[0.1] dark:bg-[#161617]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={langTab === 'libimobile'}
              onClick={() => setLangTab('libimobile')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                langTab === 'libimobile'
                  ? 'bg-white text-[#1D1D1F] shadow-xs dark:bg-[#2C2C2E] dark:text-[#F5F5F7]'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-[#F5F5F7]'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{c.tabLibimobile}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={langTab === 'bash'}
              onClick={() => setLangTab('bash')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                langTab === 'bash'
                  ? 'bg-white text-[#1D1D1F] shadow-xs dark:bg-[#2C2C2E] dark:text-[#F5F5F7]'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-[#F5F5F7]'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{c.tabBash}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={langTab === 'python'}
              onClick={() => setLangTab('python')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                langTab === 'python'
                  ? 'bg-white text-[#1D1D1F] shadow-xs dark:bg-[#2C2C2E] dark:text-[#F5F5F7]'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-[#F5F5F7]'
              }`}
            >
              <span className="font-mono text-[10px] font-bold">PY</span>
              <span>{c.tabPython}</span>
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-[#FAFAFC] dark:border-white/[0.1] dark:bg-[#161617]">
          <div className="flex items-center justify-between border-b border-black/[0.06] px-4 py-2 text-[11px] font-medium text-[#6E6E73] dark:border-white/[0.08] dark:text-[#A1A1A6]">
            <span className="font-mono">{activeFilename}</span>
            <button
              type="button"
              onClick={() => void handleCopy(`${section}-${langTab}`, activeCode)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] text-[#6E6E73] transition-colors hover:bg-black/[0.06] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              {copiedKey === `${section}-${langTab}` ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#34C759]" aria-hidden="true" />
                  <span>{c.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.copyCode}</span>
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-[1.7] text-[#1D1D1F] sm:text-[13px] dark:text-[#F5F5F7]">
            <code>{activeCode}</code>
          </pre>
        </div>
      </div>

      {/* Troubleshooting / Notes */}
      <div className="space-y-2.5">
        <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          {isActivation ? c.actNotesTitle : c.rstNotesTitle}
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
