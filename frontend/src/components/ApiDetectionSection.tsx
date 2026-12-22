import { useState } from 'react'
import { Check, Copy, Cpu, Info, ShieldAlert, ShieldCheck, Terminal } from 'lucide-react'
import {
  apiDetectionCopy,
  detectionScriptComments,
  type DetectionScriptComments,
} from '../i18n/apiDetection'
import type { Locale } from '../i18n/types'

export type DetectionSectionType = 'icloud-detection' | 'mdm-detection' | 'oem-detection'

interface ApiDetectionSectionProps {
  section: DetectionSectionType
  locale: Locale
}

function getInstallDepsCmd(s: DetectionScriptComments): string {
  return `# ${s.depsTitle}
brew install libimobiledevice libideviceactivation   # macOS
# sudo apt install libimobiledevice-utils libideviceactivation-utils  # Debian/Ubuntu

# ${s.depsOptional}
pip install pymobiledevice3 requests`
}

function getIcloudLibimobileScript(s: DetectionScriptComments): string {
  return `#!/usr/bin/env bash
set -euo pipefail

# ${s.libListUdid}
UDID="\${1:?Usage: $0 <UDID>}"

# ${s.icReadBasic}
ACT_STATE="$(ideviceactivation state -u "$UDID" 2>/dev/null || ideviceinfo -u "$UDID" -k ActivationState)"
SN="$(ideviceinfo -u "$UDID" -k SerialNumber 2>/dev/null || true)"
IMEI="$(ideviceinfo -u "$UDID" -k InternationalMobileEquipmentIdentity 2>/dev/null || true)"
echo "[*] UDID=$UDID  SN=$SN  IMEI=$IMEI  ActivationState=$ACT_STATE"

# ${s.icActivatedPath}
if [[ "$ACT_STATE" == *"Activated"* ]]; then
  FMI_ASSOC="$(ideviceinfo -u "$UDID" -q com.apple.fmip -k IsAssociated 2>/dev/null || true)"
  if [ "$FMI_ASSOC" = "true" ] || [ "$FMI_ASSOC" = "1" ]; then
    echo "[!] iCloud / FMI: ON (com.apple.fmip IsAssociated=true)"
  elif [ "$FMI_ASSOC" = "false" ] || [ "$FMI_ASSOC" = "0" ]; then
    echo "[+] iCloud / FMI: OFF (com.apple.fmip IsAssociated=false)"
  else
    echo "[?] iCloud / FMI: UNKNOWN (pair/trust device first or query GSX by SN=$SN)"
  fi
  exit 0
fi

# ${s.libIcAlbertProbe}
ACT_PLIST="$(mktemp /tmp/activation-info.XXXXXX.plist)"
HDR_FILE="$(mktemp /tmp/albert-headers.XXXXXX.txt)"
BODY_FILE="$(mktemp /tmp/albert-body.XXXXXX.xml)"
trap 'rm -f "$ACT_PLIST" "$HDR_FILE" "$BODY_FILE"' EXIT

ideviceinfo -u "$UDID" -x -k ActivationInfo > "$ACT_PLIST"
curl -sS -D "$HDR_FILE" -o "$BODY_FILE" \\
  -H "Accept: application/xml" \\
  -H "User-Agent: iOS Device Activator (MobileActivation-20 built on Jan 15 2012 at 19:07:28)" \\
  -F "InStoreActivation=false" \\
  -F "AppleSerialNumber=$SN" \\
  -F "activation-info=<$ACT_PLIST" \\
  "https://albert.apple.com/deviceservices/deviceActivation"

CTYPE="$(grep -i '^content-type:' "$HDR_FILE" | tail -n1 | tr -d '\\r')"
echo "[*] Albert $CTYPE"
if echo "$CTYPE" | grep -qi "application/x-buddyml"; then
  echo "[!] iCloud Activation Lock: ON (BuddyML)"
elif echo "$CTYPE" | grep -qi "text/xml"; then
  echo "[+] iCloud Activation Lock: OFF (XML ticket returned, not applied)"
else
  echo "[?] Unexpected response; modern Tunnel1 devices require pymobiledevice3 / Python probe"
fi`
}

function getMdmLibimobileScript(s: DetectionScriptComments): string {
  return `#!/usr/bin/env bash
set -euo pipefail

# ${s.libListUdid}
UDID="\${1:?Usage: $0 <UDID>}"

# ${s.libMdmChaperone}
IS_SUPERVISED="$(ideviceinfo -u "$UDID" -k IsSupervised 2>/dev/null || echo "false")"
CHAPERONED="$(ideviceinfo -u "$UDID" -q com.apple.mobile.chaperone -k DeviceIsChaperoned 2>/dev/null || echo "false")"
RESTRICTIONS="$(ideviceinfo -u "$UDID" -q com.apple.mobile.restriction 2>/dev/null || true)"

echo "[*] UDID=$UDID  IsSupervised=$IS_SUPERVISED  DeviceIsChaperoned=$CHAPERONED"
if [ -n "$RESTRICTIONS" ]; then
  echo "=== com.apple.mobile.restriction ==="
  echo "$RESTRICTIONS"
fi

# ${s.libMdmCfgutil}
if command -v cfgutil >/dev/null 2>&1; then
  ECID="$(ideviceinfo -u "$UDID" -k UniqueChipID)"
  echo "=== cfgutil supervision & profiles (ECID=$ECID) ==="
  cfgutil --ecid "$ECID" get isSupervised || true
  cfgutil --ecid "$ECID" list-profiles || true
fi

if [ "$IS_SUPERVISED" = "true" ] || [ "$CHAPERONED" = "true" ]; then
  echo "[!] MDM / Supervision: DETECTED"
else
  echo "[+] Lockdown Supervision: NONE (check MCInstall CloudConfiguration via pymobiledevice3 for DEP)"
fi`
}

function getOemLibimobileScript(s: DetectionScriptComments): string {
  return `#!/usr/bin/env bash
set -euo pipefail

# ${s.libListUdid}
UDID="\${1:?Usage: $0 <UDID>}"

# ${s.oemReadLockdown}
echo "=== Lockdown Identifiers ==="
for KEY in ProductType SerialNumber MLBSerialNumber UniqueChipID WiFiAddress BluetoothAddress; do
  VAL="$(ideviceinfo -u "$UDID" -k "$KEY" 2>/dev/null || echo "-")"
  printf "%-20s %s\\n" "$KEY:" "$VAL"
done

# ${s.libOemBattery}
echo "=== DiagnosticsRelay: GasGauge ==="
idevicediagnostics -u "$UDID" diagnostics GasGauge || true

# ${s.libOemIoreg}
echo "=== IORegistry: AppleSmartBattery ==="
idevicediagnostics -u "$UDID" ioregentry AppleSmartBattery || true

# ${s.libOemGestalt}
echo "=== MobileGestalt Component Serials ==="
idevicediagnostics -u "$UDID" mobilegestalt \\
  BatterySerialNumber \\
  MLBSerialNumber \\
  CoverglassSerialNumber \\
  PanelSerialNumber \\
  FrontFacingCameraModuleSerialNumber \\
  RearFacingCameraModuleSerialNumber \\
  SavageSerialNumber \\
  MesaSerialNumber || true`
}

function getIcloudBashScript(s: DetectionScriptComments): string {
  return `#!/usr/bin/env bash
set -euo pipefail

# ${s.icListUdid}
UDID="\${1:?Usage: $0 <UDID>}"

# ${s.icReadBasic}
INFO_JSON="$(pymobiledevice3 lockdown info --udid "$UDID")"
ACT_STATE="$(printf '%s' "$INFO_JSON" | jq -r '.ActivationState // "Unknown"')"
SN="$(printf '%s' "$INFO_JSON" | jq -r '.SerialNumber // ""')"
IMEI="$(printf '%s' "$INFO_JSON" | jq -r '.InternationalMobileEquipmentIdentity // ""')"

echo "[*] UDID=$UDID  SN=$SN  IMEI=$IMEI  ActivationState=$ACT_STATE"

# ${s.icActivatedPath}
if [ "$ACT_STATE" = "Activated" ] || [ "$ACT_STATE" = "FactoryActivated" ]; then
  FMI_ASSOC="$(ideviceinfo -u "$UDID" -q com.apple.fmip -k IsAssociated 2>/dev/null || \\
    pymobiledevice3 lockdown info --udid "$UDID" -d com.apple.fmip 2>/dev/null | jq -r '.IsAssociated // "unknown"')"
  if [ "$FMI_ASSOC" = "true" ] || [ "$FMI_ASSOC" = "1" ]; then
    echo "[!] iCloud / FMI: ON (com.apple.fmip IsAssociated=true)"
  elif [ "$FMI_ASSOC" = "false" ] || [ "$FMI_ASSOC" = "0" ]; then
    echo "[+] iCloud / FMI: OFF (com.apple.fmip IsAssociated=false)"
  else
    echo "[?] iCloud / FMI: UNKNOWN (pair/trust device or query GSX by SN=$SN)"
  fi
  exit 0
fi

# ${s.icUnactivatedPath}
python3 check_icloud.py "$UDID"`
}

function getIcloudPythonScript(s: DetectionScriptComments): string {
  return `import asyncio
import contextlib
import inspect
import plistlib
import re
import sys
import requests
from pymobiledevice3.lockdown import create_using_usbmux

ACTIVATION_URL = "https://albert.apple.com/deviceservices/deviceActivation"
DRM_HANDSHAKE_URL = "https://albert.apple.com/deviceservices/drmHandshake"
ACTIVATION_HEADERS = {
    "Accept": "application/xml",
    "User-Agent": "iOS Device Activator (MobileActivation-20 built on Jan 15 2012 at 19:07:28)",
    "Expect": "100-continue",
}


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


async def check_icloud_lock(udid: str) -> dict:
    """${s.icPyDoc}"""
    lockdown = await maybe_await(create_using_usbmux(serial=udid))
    try:
        state = await maybe_await(lockdown.get_value(key="ActivationState"))
        sn = await maybe_await(lockdown.get_value(key="SerialNumber"))
        imei = await maybe_await(lockdown.get_value(key="InternationalMobileEquipmentIdentity"))

        # ${s.icPyLocalCheck}
        if state in ("Activated", "FactoryActivated"):
            fmi = None
            with contextlib.suppress(Exception):
                fmi = await maybe_await(lockdown.get_value(domain="com.apple.fmip", key="IsAssociated"))
            status = "ON" if fmi is True else ("OFF" if fmi is False else "UNKNOWN")
            return {
                "udid": udid,
                "serial": sn,
                "imei": imei,
                "activation_state": state,
                "icloud_lock": status,
                "method": "lockdown:com.apple.fmip",
            }

        # ${s.icPyAlbertProbe}
        try:
            resp = await send_activation_cmd(lockdown, "CreateTunnel1SessionInfoRequest")
            if resp.get("Error") is not None:
                raise RuntimeError(str(resp))
            hs = requests.post(
                DRM_HANDSHAKE_URL,
                data=plistlib.dumps(resp["Value"]),
                headers={**ACTIVATION_HEADERS, "Content-Type": "application/x-apple-plist"},
                timeout=20,
            )
            info_resp = await send_activation_cmd(lockdown, "CreateTunnel1ActivationInfoRequest", hs.content)
            if info_resp.get("Error") is not None:
                raise RuntimeError(str(info_resp))
            act_req = {"activation-info": plistlib.dumps(info_resp["Value"])}
        except Exception:
            act_info = await maybe_await(lockdown.get_value(key="ActivationInfo"))
            act_req = {
                "InStoreActivation": False,
                "AppleSerialNumber": sn,
                "activation-info": plistlib.dumps(act_info),
            }

        # ${s.icPyReadOnlyNote}
        probe = requests.post(ACTIVATION_URL, data=act_req, headers=ACTIVATION_HEADERS, timeout=20)
        ctype = probe.headers.get("Content-Type", "")
        if "application/x-buddyml" in ctype:
            hint_match = re.search(r"[A-Za-z0-9._•*+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}", probe.text)
            return {
                "udid": udid,
                "serial": sn,
                "imei": imei,
                "activation_state": state,
                "icloud_lock": "ON",
                "apple_id_hint": hint_match.group(0) if hint_match else None,
                "method": "albert:buddyml",
            }
        if "text/xml" in ctype:
            return {
                "udid": udid,
                "serial": sn,
                "imei": imei,
                "activation_state": state,
                "icloud_lock": "OFF",
                "method": "albert:xml",
            }
        raise RuntimeError(f"Unexpected Albert response Content-Type: {ctype}")
    finally:
        with contextlib.suppress(Exception):
            await maybe_await(lockdown.close())


if __name__ == "__main__":
    target_udid = sys.argv[1] if len(sys.argv) > 1 else "00008110-001234567890001E"
    print(asyncio.run(check_icloud_lock(target_udid)))`
}

function getMdmBashScript(s: DetectionScriptComments): string {
  return `#!/usr/bin/env bash
set -euo pipefail

# ${s.mdmListUdid}
UDID="\${1:?Usage: $0 <UDID>}"

# ${s.mdmReadCloud}
CLOUD_JSON="$(pymobiledevice3 profile cloud-configuration --udid "$UDID" 2>/dev/null || echo '{}')"
CONFIG_URL="$(printf '%s' "$CLOUD_JSON" | jq -r '.ConfigurationURL // ""')"
ORG_NAME="$(printf '%s' "$CLOUD_JSON" | jq -r '.OrganizationName // ""')"
IS_SUPERVISED="$(printf '%s' "$CLOUD_JSON" | jq -r '.IsSupervised // false')"
IS_MANDATORY="$(printf '%s' "$CLOUD_JSON" | jq -r '.IsMandatory // false')"
IS_UNREMOVABLE="$(printf '%s' "$CLOUD_JSON" | jq -r '.IsMDMUnremovable // false')"
CONFIG_SOURCE="$(printf '%s' "$CLOUD_JSON" | jq -r '.ConfigurationSource // 0')"

# ${s.mdmReadProfiles}
PROFILES_JSON="$(pymobiledevice3 profile list --udid "$UDID" 2>/dev/null || echo '{}')"
HAS_MDM_PROFILE="$(printf '%s' "$PROFILES_JSON" | jq -r '
  [.. | objects | select(.PayloadType? == "com.apple.mdm")] | length > 0
')"

# ${s.mdmReadChaperone}
CHAPERONED="$(ideviceinfo -u "$UDID" -q com.apple.mobile.chaperone -k DeviceIsChaperoned 2>/dev/null || \\
  pymobiledevice3 lockdown info --udid "$UDID" -d com.apple.mobile.chaperone 2>/dev/null | jq -r '.DeviceIsChaperoned // false')"

# ${s.mdmIgnoreLocalSkip}
if [ -n "$CONFIG_URL" ] || [ "$CONFIG_SOURCE" = "1" ] || \\
   [ "$IS_SUPERVISED" = "true" ] || [ "$IS_MANDATORY" = "true" ] || \\
   [ "$IS_UNREMOVABLE" = "true" ] || [ "$HAS_MDM_PROFILE" = "true" ] || \\
   [ "$CHAPERONED" = "true" ]; then
  echo "[!] MDM / Supervision: DETECTED"
  echo "    Organization=$ORG_NAME  ConfigurationURL=$CONFIG_URL"
  echo "    Supervised=$IS_SUPERVISED  Chaperoned=$CHAPERONED  Mandatory=$IS_MANDATORY  Unremovable=$IS_UNREMOVABLE  MDMProfile=$HAS_MDM_PROFILE"
else
  echo "[+] MDM / Supervision: NONE (ConfigurationSource=$CONFIG_SOURCE)"
fi`
}

function getMdmPythonScript(s: DetectionScriptComments): string {
  return `import asyncio
import contextlib
import inspect
import sys
from pymobiledevice3.lockdown import create_using_usbmux
from pymobiledevice3.services.mobile_config import MobileConfigService


async def maybe_await(val):
    return await val if inspect.isawaitable(val) else val


def has_mdm_payload(obj) -> bool:
    if isinstance(obj, dict):
        if obj.get("PayloadType") == "com.apple.mdm":
            return True
        return any(has_mdm_payload(v) for v in obj.values())
    if isinstance(obj, list):
        return any(has_mdm_payload(item) for item in obj)
    return False


async def check_mdm_status(udid: str) -> dict:
    """${s.mdmPyDoc}"""
    lockdown = await maybe_await(create_using_usbmux(serial=udid))
    try:
        mc = MobileConfigService(lockdown)
        cloud_cfg = {}
        profiles = {}
        try:
            with contextlib.suppress(Exception):
                cloud_cfg = await maybe_await(mc.get_cloud_configuration()) or {}
            with contextlib.suppress(Exception):
                profiles = await maybe_await(mc.get_profile_list()) or {}
        finally:
            with contextlib.suppress(Exception):
                await maybe_await(mc.close())

        chaperoned = False
        with contextlib.suppress(Exception):
            chaperoned = bool(
                await maybe_await(lockdown.get_value(domain="com.apple.mobile.chaperone", key="DeviceIsChaperoned"))
            )

        config_url = (cloud_cfg.get("ConfigurationURL") or "").strip()
        config_source = cloud_cfg.get("ConfigurationSource", 0)
        is_supervised = bool(cloud_cfg.get("IsSupervised")) or chaperoned
        is_mandatory = bool(cloud_cfg.get("IsMandatory"))
        is_unremovable = bool(cloud_cfg.get("IsMDMUnremovable"))
        mdm_profile = has_mdm_payload(profiles)

        # Ignore local SkipSetup record (ConfigurationSource=2 with no ConfigurationURL & IsSupervised=False)
        mdm_detected = any([
            bool(config_url),
            config_source == 1,
            is_supervised,
            is_mandatory,
            is_unremovable,
            mdm_profile,
        ])

        return {
            "udid": udid,
            "mdm_status": "MDM" if mdm_detected else "None",
            "organization": cloud_cfg.get("OrganizationName"),
            "configuration_url": config_url or None,
            "configuration_source": config_source,
            "is_supervised": is_supervised,
            "is_mandatory": is_mandatory,
            "is_mdm_unremovable": is_unremovable,
            "has_mdm_profile": mdm_profile,
        }
    finally:
        with contextlib.suppress(Exception):
            await maybe_await(lockdown.close())


if __name__ == "__main__":
    target_udid = sys.argv[1] if len(sys.argv) > 1 else "00008110-001234567890001E"
    print(asyncio.run(check_mdm_status(target_udid)))`
}

function getOemBashScript(s: DetectionScriptComments): string {
  return `#!/usr/bin/env bash
set -euo pipefail

# ${s.oemListUdid}
UDID="\${1:?Usage: $0 <UDID>}"

# ${s.oemReadLockdown}
echo "=== Lockdown Identifiers ==="
pymobiledevice3 lockdown info --udid "$UDID" | jq '{
  ProductType,
  SerialNumber,
  MLBSerialNumber,
  UniqueChipID,
  WiFiAddress,
  BluetoothAddress
}'

# ${s.oemReadBattery}
echo "=== Battery GasGauge / IORegistry ==="
pymobiledevice3 diagnostics battery single --udid "$UDID" | jq '{
  Serial: (.Serial // .BatteryData.Serial // null),
  CycleCount,
  DesignCapacity,
  NominalChargeCapacity,
  AppleRawMaxCapacity,
  MaxCapacity
}'

# ${s.oemReadGestalt}
echo "=== MobileGestalt Component Serials ==="
pymobiledevice3 diagnostics mobilegestalt --udid "$UDID" \\
  BatterySerialNumber \\
  MLBSerialNumber \\
  CoverglassSerialNumber \\
  PanelSerialNumber \\
  FrontFacingCameraModuleSerialNumber \\
  RearFacingCameraModuleSerialNumber \\
  SavageSerialNumber \\
  MesaSerialNumber`
}

function getOemPythonScript(s: DetectionScriptComments): string {
  return `import asyncio
import contextlib
import inspect
import sys
from pymobiledevice3.lockdown import create_using_usbmux
from pymobiledevice3.services.diagnostics import DiagnosticsService

GESTALT_PART_KEYS = [
    "BatterySerialNumber",
    "MLBSerialNumber",
    "CoverglassSerialNumber",
    "PanelSerialNumber",
    "FrontFacingCameraModuleSerialNumber",
    "RearFacingCameraModuleSerialNumber",
    "SavageSerialNumber",
    "MesaSerialNumber",
]


async def maybe_await(val):
    return await val if inspect.isawaitable(val) else val


async def inspect_oem_parts(
    udid: str,
    factory_baseline: dict[str, str] | None = None,
) -> dict:
    """${s.oemPyDoc}"""
    lockdown = await maybe_await(create_using_usbmux(serial=udid))
    try:
        mlb = await maybe_await(lockdown.get_value(key="MLBSerialNumber"))
        sn = await maybe_await(lockdown.get_value(key="SerialNumber"))
        product_type = await maybe_await(lockdown.get_value(key="ProductType"))

        diag = DiagnosticsService(lockdown)
        try:
            battery = await maybe_await(diag.get_battery()) or {}
            gestalt = {}
            with contextlib.suppress(Exception):
                res = await maybe_await(diag.mobilegestalt(GESTALT_PART_KEYS))
                gestalt = (res or {}).get("MobileGestalt", {}) if isinstance(res, dict) else {}
        finally:
            with contextlib.suppress(Exception):
                await maybe_await(diag.close())

        live_serials = {
            "MLB": mlb or gestalt.get("MLBSerialNumber"),
            "Battery": battery.get("Serial") or gestalt.get("BatterySerialNumber"),
            "DisplayPanel": gestalt.get("PanelSerialNumber"),
            "Coverglass": gestalt.get("CoverglassSerialNumber"),
            "FrontCamera": gestalt.get("FrontFacingCameraModuleSerialNumber"),
            "RearCamera": gestalt.get("RearFacingCameraModuleSerialNumber"),
            "FaceID": gestalt.get("SavageSerialNumber"),
            "TouchID": gestalt.get("MesaSerialNumber"),
        }

        issues = []
        design_cap = battery.get("DesignCapacity") or 0
        nominal_cap = battery.get("NominalChargeCapacity") or 0
        health_pct = round(nominal_cap * 100 / design_cap, 1) if design_cap else None

        if battery.get("BatteryData", {}).get("Authenticity") is False:
            issues.append("Battery·Repair")

        # ${s.oemPyCompareNote}
        if factory_baseline:
            for part, expected_sn in factory_baseline.items():
                actual_sn = live_serials.get(part)
                if expected_sn and actual_sn and actual_sn != expected_sn:
                    issues.append(f"{part}·Repair")

        return {
            "udid": udid,
            "product_type": product_type,
            "serial": sn,
            "oem_status": "Repaired" if issues else "Match",
            "issues": issues,
            "battery": {
                "serial": live_serials["Battery"],
                "cycle_count": battery.get("CycleCount"),
                "design_capacity": design_cap,
                "nominal_charge_capacity": nominal_cap,
                "health_pct": health_pct,
            },
            "live_serials": {k: v for k, v in live_serials.items() if v},
        }
    finally:
        with contextlib.suppress(Exception):
            await maybe_await(lockdown.close())


if __name__ == "__main__":
    target_udid = sys.argv[1] if len(sys.argv) > 1 else "00008110-001234567890001E"
    print(asyncio.run(inspect_oem_parts(target_udid)))`
}

export function ApiDetectionSection({ section, locale }: ApiDetectionSectionProps) {
  const c = apiDetectionCopy[locale]
  const sc = detectionScriptComments[locale]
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

  const topic =
    section === 'icloud-detection'
      ? c.icloud
      : section === 'mdm-detection'
        ? c.mdm
        : c.oem

  const installDepsCmd = getInstallDepsCmd(sc)

  const activeCode =
    section === 'icloud-detection'
      ? langTab === 'libimobile'
        ? getIcloudLibimobileScript(sc)
        : langTab === 'bash'
          ? getIcloudBashScript(sc)
          : getIcloudPythonScript(sc)
      : section === 'mdm-detection'
        ? langTab === 'libimobile'
          ? getMdmLibimobileScript(sc)
          : langTab === 'bash'
            ? getMdmBashScript(sc)
            : getMdmPythonScript(sc)
        : langTab === 'libimobile'
          ? getOemLibimobileScript(sc)
          : langTab === 'bash'
            ? getOemBashScript(sc)
            : getOemPythonScript(sc)

  const activeFilename =
    section === 'icloud-detection'
      ? langTab === 'libimobile'
        ? 'check_icloud_libimobile.sh'
        : langTab === 'bash'
          ? 'check_icloud_pmd3.sh'
          : 'check_icloud.py'
      : section === 'mdm-detection'
        ? langTab === 'libimobile'
          ? 'check_mdm_libimobile.sh'
          : langTab === 'bash'
            ? 'check_mdm_pmd3.sh'
            : 'check_mdm.py'
        : langTab === 'libimobile'
          ? 'check_oem_libimobile.sh'
          : langTab === 'bash'
            ? 'check_oem_pmd3.sh'
            : 'check_oem.py'

  const CalloutIcon =
    section === 'icloud-detection'
      ? ShieldAlert
      : section === 'mdm-detection'
        ? ShieldCheck
        : Cpu

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
          {c.groupTitle}
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] sm:text-4xl dark:text-[#F5F5F7]">
          {topic.title}
        </h1>
        <p className="mt-3 text-sm leading-[1.7] text-[#6E6E73] sm:text-[15px] dark:text-[#A1A1A6]">
          {topic.subtitle}
        </p>
      </div>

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
              onClick={() => void handleCopy('detect-deps', installDepsCmd)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] text-[#6E6E73] transition-colors hover:bg-black/[0.06] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              {copiedKey === 'detect-deps' ? (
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
          <pre className="whitespace-pre-wrap break-words p-4 font-mono text-xs leading-[1.7] text-[#1D1D1F] sm:text-[13px] dark:text-[#F5F5F7]">
            <code>{installDepsCmd}</code>
          </pre>
        </div>
      </div>

      {/* 4-Step Detection Principles */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          {topic.principlesTitle}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {topic.principles.map((p) => (
            <div
              key={p.step}
              className="rounded-2xl border border-black/[0.08] bg-[#FAFAFC] p-4 dark:border-white/[0.1] dark:bg-[#161617]"
            >
              <p className="font-mono text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                STEP {p.step}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {p.title}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                {p.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Key Principle Callout */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#0071E3]/20 bg-[#0071E3]/[0.05] px-4 py-3.5 text-xs leading-relaxed text-[#1D1D1F] sm:text-sm dark:border-[#2997FF]/25 dark:bg-[#2997FF]/10 dark:text-[#F5F5F7]">
        <CalloutIcon
          className="mt-0.5 h-4 w-4 shrink-0 text-[#0066CC] dark:text-[#2997FF]"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-[#0066CC] dark:text-[#2997FF]">{topic.calloutTitle}</p>
          <p className="mt-1 text-[#6E6E73] dark:text-[#A1A1A6]">{topic.calloutBody}</p>
        </div>
      </div>

      {/* Key Signals Table */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          {topic.signalsTitle}
        </h2>
        <div className="overflow-hidden rounded-2xl border border-black/[0.08] dark:border-white/[0.1]">
          <table className="w-full table-fixed border-collapse text-left text-xs sm:text-[13px]">
            <colgroup>
              <col className="w-[27%]" />
              <col className="w-[18%]" />
              <col className="w-[18%]" />
              <col className="w-[37%]" />
            </colgroup>
            <thead className="bg-[#FAFAFC] text-[#6E6E73] dark:bg-[#161617] dark:text-[#A1A1A6]">
              <tr>
                <th className="break-words px-3 py-2.5 font-semibold sm:px-4">{c.colSignal}</th>
                <th className="break-words px-3 py-2.5 font-semibold sm:px-4">{c.colSource}</th>
                <th className="break-words px-3 py-2.5 font-semibold sm:px-4">{c.colNormal}</th>
                <th className="break-words px-3 py-2.5 font-semibold sm:px-4">{c.colMeaning}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {topic.signals.map((row) => (
                <tr key={row.signal}>
                  <td className="break-words align-top px-3 py-2.5 font-mono font-medium text-[#1D1D1F] sm:px-4 dark:text-[#F5F5F7]">
                    {row.signal}
                  </td>
                  <td className="break-words align-top px-3 py-2.5 font-mono text-[#6E6E73] sm:px-4 dark:text-[#A1A1A6]">
                    {row.source}
                  </td>
                  <td className="break-words align-top px-3 py-2.5 font-mono text-[#0066CC] sm:px-4 dark:text-[#2997FF]">
                    {row.normal}
                  </td>
                  <td className="break-words align-top px-3 py-2.5 leading-relaxed text-[#6E6E73] sm:px-4 dark:text-[#A1A1A6]">
                    {row.meaning}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* libimobiledevice / pymobiledevice3 / Python Code Tabs */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            {topic.scriptTitle}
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
          <pre className="whitespace-pre-wrap break-words p-4 font-mono text-xs leading-[1.7] text-[#1D1D1F] sm:text-[13px] dark:text-[#F5F5F7]">
            <code>{activeCode}</code>
          </pre>
        </div>
      </div>

      {/* Troubleshooting / Notes */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-[#0066CC] dark:text-[#2997FF]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            {topic.notesTitle}
          </h2>
        </div>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
          {topic.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
