import type { Locale } from './types'

export interface ApiActivationCopy {
  groupTitle: string
  navActivation: string
  navReset: string

  // Common
  tabLibimobile: string
  tabBash: string
  tabPython: string
  copyCode: string
  copied: string
  prereqTitle: string
  prereqDesc: string
  paramsTitle: string
  colParam: string
  colType: string
  colDefault: string
  colDesc: string

  // Activation page
  actTitle: string
  actSubtitle: string
  actPipelineTitle: string
  actSteps: Array<{ step: string; title: string; detail: string }>
  actWifiTitle: string
  actWifiDesc: string
  actScriptTitle: string
  actNotesTitle: string
  actNotes: string[]
  actParams: Array<{ name: string; type: string; def: string; desc: string }>

  // Reset / Erase page
  rstTitle: string
  rstSubtitle: string
  rstWarningTitle: string
  rstWarningBody: string
  rstHowTitle: string
  rstHowDesc: string
  rstScriptTitle: string
  rstNotesTitle: string
  rstNotes: string[]
  rstParams: Array<{ name: string; type: string; def: string; desc: string }>
}

const zhCN: ApiActivationCopy = {
  groupTitle: '激活与重置',
  navActivation: '激活与 Wi-Fi 描述文件',
  navReset: '设备重置与抹除',

  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python 实现',
  copyCode: '复制代码',
  copied: '已复制',
  prereqTitle: '环境依赖',
  prereqDesc:
    '通过 USB 连接目标 iOS 设备（macOS 内置 usbmuxd，Windows 需安装 Apple Mobile Device Support），按需安装原生 libimobiledevice 工具链或 pymobiledevice3：',
  paramsTitle: '关键参数说明',
  colParam: '参数',
  colType: '类型',
  colDefault: '默认值',
  colDesc: '说明',

  actTitle: '设备无交互激活与 Wi-Fi 描述文件推送',
  actSubtitle:
    '基于 pymobiledevice3 实现与 GiggleTech 桌面端一致的完整无交互激活流程：通过 Apple Albert 服务完成激活、预设语言与时区、推送自动加入的 Wi-Fi 描述文件，并通过 MCInstall CloudConfiguration 与 Darwin 通知直接跳过全部 49 项设置向导进入主屏幕。',
  actPipelineTitle: '六步完整执行流程',
  actSteps: [
    {
      step: '01',
      title: '无交互设备激活（mobileactivationd）',
      detail:
        '查询 GetActivationStateRequest；未激活时优先走 Tunnel1 Session DRM 握手请求 Apple Albert 服务，旧机型自动回退 lockdown Activate。若返回 application/x-buddyml 则判定存在 iCloud 激活锁并立即终止。',
    },
    {
      step: '02',
      title: '预设语言、地区与时区',
      detail:
        '在跳过向导前通过 lockdown 写入 language（如 zh-Hans）、locale（如 zh_CN）与 timezone（如 Asia/Shanghai），避免设备停留在欢迎页语言选择界面。',
    },
    {
      step: '03',
      title: '推送自动加入 Wi-Fi 描述文件',
      detail:
        '通过 MobileConfigService.install_wifi_profile 推送 WPA/NONE 加密的 Wi-Fi 描述文件（auto_join=True），遇设备端 4099 或 profiled 瞬态失效时自动退避重试最多 3 次。',
    },
    {
      step: '04',
      title: '写入 CloudConfiguration 跳过设置向导',
      detail:
        '通过 MCInstall 写入 CloudConfigurationUIComplete=true、ConfigurationSource=2 与 49 项 SkipSetup 清单（涵盖 AppleID、Passcode、Biometric、Siri、WiFi、Welcome、Intelligence 等）。',
    },
    {
      step: '05',
      title: '写入完成标记并广播退出通知',
      detail:
        '写入 ActivationStateAcknowledged、iTunesHasConnected 与 com.apple.purplebuddy/SetupDone，随后通过 NotificationProxyService 广播 3 条通知退出设置向导，无需重启设备。',
    },
    {
      step: '06',
      title: 'SpringBoard 后置验证',
      detail:
        '连接 SpringBoardServicesService 并回读 com.apple.purplebuddy/SetupDone，确认设备已真正退出 Setup Assistant 进入桌面。',
    },
  ],
  actWifiTitle: '关于 Wi-Fi 描述文件推送',
  actWifiDesc:
    '既可在激活流程中随设备自动下发（无需人工确认），也可对已激活设备单独补装。已激活设备推送后需通过 profile list 检查是否存在名为 "WiFi Profile For <SSID>" 的配置；若手机端尚未点击确认，则处于待安装状态。',
  actScriptTitle: '完整激活与推送 Wi-Fi 指令',
  actNotesTitle: '排错与注意事项',
  actNotes: [
    '遇到 Content-Type: application/x-buddyml 说明设备开启了查找我的 iPhone / iCloud 激活锁，无交互脚本会直接报错退出。',
    'Wi-Fi 描述文件推送时若遇到 ErrorCode 4099 或 managedconfiguration.profiled invalidated，属于设备刚激活后的短暂服务重启，等待 1–2 秒重试即可成功。',
    '通过 lockdown 的 com.apple.Accessibility / EnableWifiConnections 可控制是否允许该设备后续通过 Wi-Fi 建立 usbmux 连接（批量质检环境通常设为 false）。',
  ],
  actParams: [
    { name: 'UDID / device_id', type: 'string', def: '必填', desc: '通过 pymobiledevice3 usbmux list 获取的设备 UDID' },
    { name: 'language / locale', type: 'string', def: 'zh-Hans / zh_CN', desc: '预设系统语言与区域代码' },
    { name: 'timezone', type: 'string', def: 'Asia/Shanghai', desc: 'IANA 时区标识' },
    { name: 'wifi_ssid / wifi_password', type: 'string', def: '可选', desc: '自动加入的 Wi-Fi 名称与密码（无密码时加密类型设为 NONE）' },
    { name: 'enable_wifi_connections', type: 'boolean', def: 'false', desc: '是否开启 Wi-Fi usbmux 无线连接（com.apple.Accessibility）' },
  ],

  rstTitle: '设备重置与抹除（EraseDevice）',
  rstSubtitle:
    '通过 Apple MobileConfig（MCInstall）服务向目标 iOS 设备下发 EraseDevice 指令，实现批量快速还原所有内容和设置，无需在手机端手动操作。',
  rstWarningTitle: '不可逆操作提醒',
  rstWarningBody:
    'EraseDevice 会立即抹除设备上所有用户数据、应用和本地设置并自动重启至 Hello 激活界面。执行前请确保已完成质检报告上传或数据备份。',
  rstHowTitle: '实现原理',
  rstHowDesc:
    '底层通过 MobileConfigService 发送 RequestType="EraseDevice" 的 plist 指令（支持 PreserveDataPlan 保留 eSIM 套餐与 DisallowProximitySetup 禁用附近设备快速设置）。指令生效后设备会立即断开 USB 连接，客户端捕获 ConnectionTerminatedError 属于正常成功路径。',
  rstScriptTitle: '设备抹除指令',
  rstNotesTitle: '注意事项',
  rstNotes: [
    '抹除指令发出后设备会立刻重启并断开 USB，因此 Python 中捕获 ConnectionTerminatedError 应视为触发成功。',
    '若设备已开启“查找我的 iPhone”（激活锁），抹除重启后仍需输入原 Apple ID 才能重新激活。',
    '如需同时清除 eSIM 蜂窝套餐，将 preserve_data_plan 设为 False（Bash 使用 --no-preserve-data-plan）。',
  ],
  rstParams: [
    { name: 'UDID / device_id', type: 'string', def: '必填', desc: '目标设备的 USB UDID' },
    { name: 'preserve_data_plan', type: 'boolean', def: 'true', desc: '抹除后是否保留设备内的 eSIM / 蜂窝数据套餐' },
    { name: 'disallow_proximity_setup', type: 'boolean', def: 'true', desc: '重启进入激活向导时是否禁用“使用附近 iPhone 快速设置”弹窗' },
  ],
}

const zhTW: ApiActivationCopy = {
  ...zhCN,
  groupTitle: '啟用與重置',
  navActivation: '啟用與 Wi-Fi 描述檔',
  navReset: '裝置重置與清除',

  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python 實作',
  copyCode: '複製程式碼',
  copied: '已複製',
  prereqTitle: '環境相依套件',
  prereqDesc:
    '透過 USB 連接目標 iOS 裝置（macOS 內建 usbmuxd，Windows 需安裝 Apple Mobile Device Support），依需求安裝原生 libimobiledevice 工具鏈或 pymobiledevice3：',
  paramsTitle: '關鍵參數說明',
  colParam: '參數',
  colType: '型別',
  colDefault: '預設值',
  colDesc: '說明',

  actTitle: '裝置無互動啟用與 Wi-Fi 描述檔推送',
  actSubtitle:
    '基於 pymobiledevice3 實作與 GiggleTech 桌面端一致的完整無互動啟用流程：連線 Apple Albert 完成啟用、預設語言與時區、推送自動加入的 Wi-Fi 描述檔，並透過 MCInstall CloudConfiguration 與 Darwin 通知直接略過全部 49 項設定輔助程式進入主畫面。',
  actPipelineTitle: '六步驟完整執行流程',
  actSteps: [
    {
      step: '01',
      title: '無互動裝置啟用（mobileactivationd）',
      detail:
        '查詢 GetActivationStateRequest；未啟用時優先透過 Tunnel1 Session DRM 交握呼叫 Apple Albert 服務，舊機型自動退回 lockdown Activate。若回傳 application/x-buddyml 則判定存在 iCloud 啟用鎖定並立即中止。',
    },
    {
      step: '02',
      title: '預設語言、地區與時區',
      detail:
        '在略過設定前透過 lockdown 寫入 language、locale 與 timezone，避免裝置停留在歡迎頁面的語言選擇畫面。',
    },
    {
      step: '03',
      title: '推送自動加入 Wi-Fi 描述檔',
      detail:
        '透過 MobileConfigService.install_wifi_profile 推送 WPA/NONE 加密的 Wi-Fi 描述檔（auto_join=True），遇到裝置端錯誤碼 4099 或 profiled 暫時失效時自動退避重試最多 3 次。',
    },
    {
      step: '04',
      title: '寫入 CloudConfiguration 略過設定輔助程式',
      detail:
        '透過 MCInstall 寫入 CloudConfigurationUIComplete=true、ConfigurationSource=2 與 49 項 SkipSetup 清單，自動略過 AppleID、Passcode、Biometric、Siri、WiFi 等步驟。',
    },
    {
      step: '05',
      title: '寫入完成標記並廣播退出通知',
      detail:
        '寫入 ActivationStateAcknowledged、iTunesHasConnected 與 com.apple.purplebuddy/SetupDone，再透過 NotificationProxyService 廣播 3 條通知退出設定輔助程式，無需重開機。',
    },
    {
      step: '06',
      title: 'SpringBoard 後置驗證',
      detail:
        '連線 SpringBoardServicesService 並回讀 com.apple.purplebuddy/SetupDone，確認裝置已真正進入主畫面。',
    },
  ],
  actWifiTitle: '關於 Wi-Fi 描述檔推送',
  actWifiDesc:
    '可在啟用流程中自動推送，亦可針對已啟用裝置單獨補裝。已啟用裝置推送後可透過 profile list 檢查是否已出現 "WiFi Profile For <SSID>"。',
  actScriptTitle: '完整啟用與推送 Wi-Fi 指令',
  actNotesTitle: '排錯與注意事項',
  actNotes: [
    '回傳 Content-Type: application/x-buddyml 表示裝置啟用了尋找我的 iPhone / iCloud 啟用鎖定，無互動腳本會直接報錯結束。',
    '推送 Wi-Fi 描述檔若遇到 ErrorCode 4099 或 managedconfiguration.profiled invalidated，屬裝置剛啟用後的短暫服務重啟，等待 1–2 秒重試即可。',
    '透過 com.apple.Accessibility / EnableWifiConnections 可控制是否允許裝置以 Wi-Fi 建立 usbmux 連線。',
  ],
  actParams: [
    { name: 'UDID / device_id', type: 'string', def: '必填', desc: '透過 pymobiledevice3 usbmux list 取得的裝置 UDID' },
    { name: 'language / locale', type: 'string', def: 'zh-Hans / zh_CN', desc: '預設系統語言與地區代碼' },
    { name: 'timezone', type: 'string', def: 'Asia/Shanghai', desc: 'IANA 時區識別碼' },
    { name: 'wifi_ssid / wifi_password', type: 'string', def: '選填', desc: '自動加入的 Wi-Fi 名稱與密碼（無密碼時設為 NONE）' },
    { name: 'enable_wifi_connections', type: 'boolean', def: 'false', desc: '是否開啟 Wi-Fi usbmux 無線連線' },
  ],

  rstTitle: '裝置重置與清除（EraseDevice）',
  rstSubtitle:
    '透過 Apple MobileConfig（MCInstall）服務對目標 iOS 裝置發送 EraseDevice 指令，快速批次清除所有內容與設定，無需在手機端手動操作。',
  rstWarningTitle: '不可逆操作提醒',
  rstWarningBody:
    'EraseDevice 會立即清除裝置上所有資料、應用程式與本地設定並重新開機至 Hello 啟用畫面。執行前請確認已完成質檢報告上傳或資料備份。',
  rstHowTitle: '實作原理',
  rstHowDesc:
    '底層透過 MobileConfigService 發送 RequestType="EraseDevice" 的 plist 指令（支援 PreserveDataPlan 保留 eSIM 方案與 DisallowProximitySetup 停用快速開始）。指令生效後裝置會立即中斷 USB 連線，擷取 ConnectionTerminatedError 屬正常完成路徑。',
  rstScriptTitle: '裝置清除指令',
  rstNotesTitle: '注意事項',
  rstNotes: [
    '清除指令送出後裝置會立即重啟並斷開 USB，Python 端擷取到 ConnectionTerminatedError 應視為觸發成功。',
    '若裝置開啟了「尋找我的 iPhone」，清除重啟後仍需輸入原 Apple ID 才能重新啟用。',
    '若需一併清除 eSIM 行動方案，請將 preserve_data_plan 設為 False（Bash 使用 --no-preserve-data-plan）。',
  ],
  rstParams: [
    { name: 'UDID / device_id', type: 'string', def: '必填', desc: '目標裝置的 USB UDID' },
    { name: 'preserve_data_plan', type: 'boolean', def: 'true', desc: '清除後是否保留裝置內的 eSIM / 行動數據方案' },
    { name: 'disallow_proximity_setup', type: 'boolean', def: 'true', desc: '重啟進入啟用輔助程式時是否停用「靠近其他裝置快速設定」' },
  ],
}

const en: ApiActivationCopy = {
  groupTitle: 'Activation & Reset',
  navActivation: 'Activation & Wi-Fi Profile',
  navReset: 'Device Reset & Erase',

  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python',
  copyCode: 'Copy code',
  copied: 'Copied',
  prereqTitle: 'Prerequisites',
  prereqDesc:
    'Connect the target iOS device via USB (macOS includes usbmuxd; Windows requires Apple Mobile Device Support) and install either native libimobiledevice or pymobiledevice3:',
  paramsTitle: 'Key Parameters',
  colParam: 'Parameter',
  colType: 'Type',
  colDefault: 'Default',
  colDesc: 'Description',

  actTitle: 'Headless Device Activation & Wi-Fi Profile Push',
  actSubtitle:
    'Replicates GiggleTech Desktop’s full headless activation pipeline using pymobiledevice3: activates via Apple Albert, presets language/locale/timezone, installs an auto-join Wi-Fi configuration profile, and skips all 49 Setup Assistant panes via MCInstall CloudConfiguration and Darwin notifications.',
  actPipelineTitle: '6-Step Activation Pipeline',
  actSteps: [
    {
      step: '01',
      title: 'Headless Activation (mobileactivationd)',
      detail:
        'Queries GetActivationStateRequest. If Unactivated, performs Tunnel1 Session DRM handshake with Apple Albert (falling back to legacy lockdown Activate on older devices). Aborts immediately if Apple returns application/x-buddyml (iCloud Activation Lock).',
    },
    {
      step: '02',
      title: 'Preset Language, Locale & Timezone',
      detail:
        'Sets language (e.g. zh-Hans or en), locale (e.g. zh_CN or en_US), and timezone via lockdown so the device does not stall on the Welcome screen.',
    },
    {
      step: '03',
      title: 'Install Auto-Join Wi-Fi Profile',
      detail:
        'Pushes a WPA or open (NONE) Wi-Fi profile via MobileConfigService.install_wifi_profile with auto_join=True. Automatically retries up to 3 times on transient ErrorCode 4099 / profiled invalidation.',
    },
    {
      step: '04',
      title: 'Write CloudConfiguration to Skip Setup',
      detail:
        'Applies CloudConfigurationUIComplete=true, ConfigurationSource=2, and all 49 SkipSetup keys (AppleID, Passcode, Biometric, Siri, WiFi, Welcome, Intelligence, CameraButton, etc.) through MCInstall.',
    },
    {
      step: '05',
      title: 'Set Setup Flags & Post Exit Notifications',
      detail:
        'Sets ActivationStateAcknowledged, iTunesHasConnected, and com.apple.purplebuddy/SetupDone, then broadcasts three Darwin notifications via NotificationProxyService to exit Setup Assistant without rebooting.',
    },
    {
      step: '06',
      title: 'Post-Verification via SpringBoard',
      detail:
        'Connects to SpringBoardServicesService and reads back com.apple.purplebuddy/SetupDone to verify the device has reached the Home Screen.',
    },
  ],
  actWifiTitle: 'Wi-Fi Configuration Profile Notes',
  actWifiDesc:
    'Wi-Fi profiles can be pushed automatically during activation or installed standalone on already-activated devices. Verify installation with profile list by checking for PayloadDisplayName == "WiFi Profile For <SSID>".',
  actScriptTitle: 'Complete Activation & Wi-Fi Profile Commands',
  actNotesTitle: 'Troubleshooting & Notes',
  actNotes: [
    'If Apple returns Content-Type: application/x-buddyml, the device has iCloud Activation Lock enabled and cannot be activated headlessly.',
    'ErrorCode 4099 or "managedconfiguration.profiled invalidated" right after activation is transient—retrying after 1–2 seconds resolves it.',
    'Setting com.apple.Accessibility / EnableWifiConnections to false prevents unintended wireless usbmux pairing in warehouse environments.',
  ],
  actParams: [
    { name: 'UDID / device_id', type: 'string', def: 'Required', desc: 'Target USB device UDID from pymobiledevice3 usbmux list' },
    { name: 'language / locale', type: 'string', def: 'zh-Hans / zh_CN', desc: 'Initial iOS language and locale identifiers' },
    { name: 'timezone', type: 'string', def: 'Asia/Shanghai', desc: 'IANA timezone identifier' },
    { name: 'wifi_ssid / wifi_password', type: 'string', def: 'Optional', desc: 'Auto-join Wi-Fi SSID and password (use NONE encryption if open)' },
    { name: 'enable_wifi_connections', type: 'boolean', def: 'false', desc: 'Allow or block wireless usbmux connections' },
  ],

  rstTitle: 'Device Reset & Erase (EraseDevice)',
  rstSubtitle:
    'Triggers a full factory reset on a USB-connected iOS device via Apple’s MobileConfig (MCInstall) EraseDevice command—no manual tapping required.',
  rstWarningTitle: 'Irreversible Action',
  rstWarningBody:
    'EraseDevice permanently wipes all user data, installed apps, and local settings, then reboots the device to the Hello screen. Ensure inspection reports are uploaded before running.',
  rstHowTitle: 'How It Works',
  rstHowDesc:
    'Sends a RequestType="EraseDevice" plist via MobileConfigService with PreserveDataPlan and DisallowProximitySetup flags. The device immediately drops the USB connection once the wipe begins, so catching ConnectionTerminatedError is the expected success path.',
  rstScriptTitle: 'Device Erase Commands',
  rstNotesTitle: 'Notes',
  rstNotes: [
    'Once accepted, the device immediately reboots and disconnects from USB—treat ConnectionTerminatedError in Python as a successful trigger.',
    'Devices with Find My iPhone enabled will still require the original Apple ID after erasing.',
    'To also wipe installed eSIM cellular plans, set preserve_data_plan=False (or pass --no-preserve-data-plan in Bash).',
  ],
  rstParams: [
    { name: 'UDID / device_id', type: 'string', def: 'Required', desc: 'Target USB device UDID' },
    { name: 'preserve_data_plan', type: 'boolean', def: 'true', desc: 'Keep existing eSIM / cellular data plans after erasing' },
    { name: 'disallow_proximity_setup', type: 'boolean', def: 'true', desc: 'Suppress Quick Start proximity setup prompts after reboot' },
  ],
}

const ja: ApiActivationCopy = {
  ...en,
  groupTitle: 'アクティベーションと初期化',
  navActivation: 'アクティベーションと Wi-Fi 構成',
  navReset: 'デバイス初期化（消去）',
  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python 実装',
  copyCode: 'コードをコピー',
  copied: 'コピー済み',
  prereqTitle: '前提条件',
  prereqDesc:
    '対象 iOS デバイスを USB 接続し（Windows は Apple Mobile Device Support が必要）、pymobiledevice3 をインストールします：',
  paramsTitle: '主要パラメータ',
  colParam: 'パラメータ',
  colType: '型',
  colDefault: '既定値',
  colDesc: '説明',
  actTitle: '無人アクティベーションと Wi-Fi プロファイル配布',
  actSubtitle:
    'GiggleTech デスクトップと同じ pymobiledevice3 ベースの無人アクティベーション手順です。Apple Albert での認証、言語・タイムゾーン設定、自動接続 Wi-Fi プロファイルの配布、CloudConfiguration と Darwin 通知によるセットアップアシスタント 49 項目のスキップを一括実行します。',
  actPipelineTitle: '6 ステップの実行フロー',
  actWifiTitle: 'Wi-Fi プロファイル配布について',
  actWifiDesc:
    'アクティベーション時に自動適用できるほか、アクティベーション済み端末へ単独で追加配布することも可能です。profile list で "WiFi Profile For <SSID>" の存在を確認できます。',
  actScriptTitle: 'アクティベーション・Wi-Fi 配布コマンド',
  actNotesTitle: '注意事項・トラブルシューティング',
  rstTitle: 'デバイス初期化・全消去（EraseDevice）',
  rstSubtitle:
    'Apple MobileConfig（MCInstall）サービスの EraseDevice コマンドを使用し、USB 接続された iOS デバイスを端末操作なしで工場出荷状態へ初期化します。',
  rstWarningTitle: '取り消し不可の操作',
  rstWarningBody:
    'EraseDevice は端末内の全データ・アプリ・設定を即座に消去し、Hello 画面へ再起動します。実行前に検品レポートのアップロード完了を確認してください。',
  rstHowTitle: '動作仕組み',
  rstHowDesc:
    'MobileConfigService 経由で RequestType="EraseDevice" を送信します。処理開始直後に USB 接続が切断されるため、Python で ConnectionTerminatedError が送出されるのが正常終了です。',
  rstScriptTitle: 'デバイス初期化コマンド',
  rstNotesTitle: '注意事項',
}

const fr: ApiActivationCopy = {
  ...en,
  groupTitle: 'Activation & Réinitialisation',
  navActivation: 'Activation & Profil Wi-Fi',
  navReset: 'Réinitialisation / Effacement',
  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python',
  copyCode: 'Copier le code',
  copied: 'Copié',
  prereqTitle: 'Prérequis',
  prereqDesc:
    'Connectez l’appareil iOS en USB (usbmuxd intégré sur macOS ; Apple Mobile Device Support requis sur Windows) et installez pymobiledevice3 :',
  paramsTitle: 'Paramètres clés',
  colParam: 'Paramètre',
  colType: 'Type',
  colDefault: 'Défaut',
  colDesc: 'Description',
  actTitle: 'Activation sans interaction et profil Wi-Fi',
  actSubtitle:
    'Reproduit le flux d’activation complet de GiggleTech Desktop via pymobiledevice3 : activation auprès d’Apple Albert, langue/fuseau horaire, profil Wi-Fi à connexion automatique et contournement des 49 écrans de l’assistant de configuration.',
  actPipelineTitle: 'Pipeline d’activation en 6 étapes',
  actWifiTitle: 'Déploiement du profil Wi-Fi',
  actWifiDesc:
    'Le profil Wi-Fi peut être poussé automatiquement lors de l’activation ou installé séparément sur un appareil déjà activé. Vérifiez avec profile list la présence de "WiFi Profile For <SSID>".',
  actScriptTitle: 'Commandes d’activation et profil Wi-Fi',
  actNotesTitle: 'Dépannage et remarques',
  rstTitle: 'Réinitialisation et effacement (EraseDevice)',
  rstSubtitle:
    'Déclenche une réinitialisation complète d’un appareil iOS connecté en USB via la commande EraseDevice du service Apple MobileConfig (MCInstall).',
  rstWarningTitle: 'Action irréversible',
  rstWarningBody:
    'EraseDevice efface définitivement toutes les données, applications et réglages puis redémarre sur l’écran Bonjour. Vérifiez que les rapports d’inspection ont bien été envoyés avant exécution.',
  rstHowTitle: 'Fonctionnement',
  rstHowDesc:
    'Envoie un plist RequestType="EraseDevice" via MobileConfigService. L’appareil coupe immédiatement la connexion USB : intercepter ConnectionTerminatedError correspond au comportement normal.',
  rstScriptTitle: 'Commandes d’effacement',
  rstNotesTitle: 'Remarques',
}

const es: ApiActivationCopy = {
  ...en,
  groupTitle: 'Activación y Restablecimiento',
  navActivation: 'Activación y Perfil Wi-Fi',
  navReset: 'Restablecer / Borrar dispositivo',
  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python',
  copyCode: 'Copiar código',
  copied: 'Copiado',
  prereqTitle: 'Requisitos previos',
  prereqDesc:
    'Conecta el dispositivo iOS por USB (macOS incluye usbmuxd; Windows requiere Apple Mobile Device Support) e instala pymobiledevice3:',
  paramsTitle: 'Parámetros clave',
  colParam: 'Parámetro',
  colType: 'Tipo',
  colDefault: 'Por defecto',
  colDesc: 'Descripción',
  actTitle: 'Activación desatendida y perfil Wi-Fi',
  actSubtitle:
    'Replica el flujo completo de GiggleTech Desktop con pymobiledevice3: activación con Apple Albert, idioma y zona horaria, instalación de perfil Wi-Fi con conexión automática y omisión de los 49 pasos del asistente de configuración.',
  actPipelineTitle: 'Flujo de activación en 6 pasos',
  actWifiTitle: 'Envío de perfil Wi-Fi',
  actWifiDesc:
    'Puede aplicarse automáticamente durante la activación o instalarse por separado en equipos ya activados. Comprueba la instalación con profile list buscando "WiFi Profile For <SSID>".',
  actScriptTitle: 'Comandos de activación y perfil Wi-Fi',
  actNotesTitle: 'Solución de problemas y notas',
  rstTitle: 'Restablecimiento y borrado (EraseDevice)',
  rstSubtitle:
    'Ejecuta un borrado completo de fábrica en dispositivos iOS conectados por USB mediante el comando EraseDevice de Apple MobileConfig (MCInstall).',
  rstWarningTitle: 'Acción irreversible',
  rstWarningBody:
    'EraseDevice elimina permanentemente todos los datos, aplicaciones y ajustes locales, reiniciando en la pantalla de bienvenida. Asegúrate de haber subido los informes antes de ejecutarlo.',
  rstHowTitle: 'Cómo funciona',
  rstHowDesc:
    'Envía un plist RequestType="EraseDevice" mediante MobileConfigService. Al iniciarse el borrado, el equipo corta la conexión USB; capturar ConnectionTerminatedError es el resultado esperado.',
  rstScriptTitle: 'Comandos de borrado',
  rstNotesTitle: 'Notas',
}

const it: ApiActivationCopy = {
  ...en,
  groupTitle: 'Attivazione e Ripristino',
  navActivation: 'Attivazione e Profilo Wi-Fi',
  navReset: 'Ripristino / Inizializzazione',
  tabLibimobile: 'libimobiledevice (Bash)',
  tabBash: 'pymobiledevice3 (Bash)',
  tabPython: 'Python',
  copyCode: 'Copia codice',
  copied: 'Copiato',
  prereqTitle: 'Prerequisiti',
  prereqDesc:
    'Collega il dispositivo iOS via USB (macOS include usbmuxd; Windows richiede Apple Mobile Device Support) e installa pymobiledevice3:',
  paramsTitle: 'Parametri principali',
  colParam: 'Parametro',
  colType: 'Tipo',
  colDefault: 'Predefinito',
  colDesc: 'Descrizione',
  actTitle: 'Attivazione automatica e profilo Wi-Fi',
  actSubtitle:
    'Replica il flusso completo di GiggleTech Desktop tramite pymobiledevice3: attivazione su Apple Albert, lingua e fuso orario, installazione del profilo Wi-Fi automatico e salto dei 49 passaggi di Setup Assistant.',
  actPipelineTitle: 'Flusso di attivazione in 6 fasi',
  actWifiTitle: 'Distribuzione del profilo Wi-Fi',
  actWifiDesc:
    'Può essere installato automaticamente durante l’attivazione oppure inviato separatamente a dispositivi già attivi. Verifica con profile list la presenza di "WiFi Profile For <SSID>".',
  actScriptTitle: 'Comandi di attivazione e profilo Wi-Fi',
  actNotesTitle: 'Note e risoluzione problemi',
  rstTitle: 'Ripristino e inizializzazione (EraseDevice)',
  rstSubtitle:
    'Avvia il ripristino completo alle impostazioni di fabbrica su dispositivi iOS collegati via USB tramite il comando EraseDevice di Apple MobileConfig (MCInstall).',
  rstWarningTitle: 'Operazione irreversibile',
  rstWarningBody:
    'EraseDevice cancella definitivamente dati, app e impostazioni locali e riavvia il dispositivo alla schermata iniziale. Assicurati di aver caricato i report di ispezione prima di procedere.',
  rstHowTitle: 'Come funziona',
  rstHowDesc:
    'Invia un plist RequestType="EraseDevice" tramite MobileConfigService. Il dispositivo interrompe subito la connessione USB: intercettare ConnectionTerminatedError indica l’avvio riuscito.',
  rstScriptTitle: 'Comandi di inizializzazione',
  rstNotesTitle: 'Note',
}

export const apiActivationCopy: Record<Locale, ApiActivationCopy> = {
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  en,
  ja,
  fr,
  es,
  it,
}

export interface ActivationScriptComments {
  // Install deps
  depsOptA: string
  depsOptAMac: string
  depsOptALinux: string
  depsOptB: string

  // libimobiledevice activation
  libListUdid: string
  libCheckActivate: string
  libPair: string
  libWifiTitle: string
  libWifiNote1: string
  libWifiNote2: string
  libNotify: string

  // pymobiledevice3 bash activation
  pmdListUdid: string
  pmdCheckActivate: string
  pmdLocaleWifiConn: string
  pmdPushWifi: string
  pmdVerifyWifi: string
  pmdCloudPlist: string
  pmdNotify: string

  // Python activation
  pyHeadlessDoc: string
  pyWifiDoc: string
  pyStep1: string
  pyStep2: string
  pyStep3: string
  pyStep4: string
  pyStep5: string
  pyStep6: string

  // libimobiledevice erase
  libEraseList: string
  libEraseOptA1: string
  libEraseOptA2: string
  libEraseOptB1: string
  libEraseOptB2: string
  libEraseExtra: string

  // pymobiledevice3 bash erase
  pmdEraseList: string
  pmdEraseRun: string
  pmdEraseNoPlan: string

  // Python erase
  pyEraseDoc: string
  pyEraseFallback: string
  pyEraseDisconnected: string
}

export const activationScriptComments: Record<Locale, ActivationScriptComments> = {
  'zh-CN': {
    depsOptA: '方式 A：原生 C 工具链 (libimobiledevice + libideviceactivation)',
    depsOptAMac: 'macOS',
    depsOptALinux: 'Debian/Ubuntu',
    depsOptB: '方式 B：Python 工具链 (pymobiledevice3，支持 MCInstall Wi-Fi 描述文件 / CloudConfiguration / EraseDevice)',

    libListUdid: '1. 列出已连接的 USB 设备 UDID',
    libCheckActivate: '2. 检查当前激活状态，未激活则调用 ideviceactivation 执行激活',
    libPair: '3. 与设备建立配对（若尚未配对）',
    libWifiTitle: '4. 推送 Wi-Fi .mobileconfig 描述文件（可选）',
    libWifiNote1: '注：原生 libimobiledevice 未内置 MCInstall CLI，macOS 可配合 Apple Configurator (cfgutil)，',
    libWifiNote2: '    跨平台推荐使用 pymobiledevice3 profile install-wifi-profile',
    libNotify: '5. 广播 Setup Assistant 退出通知（无需重启设备）',

    pmdListUdid: '1. 查看已连接设备的 UDID（可选）',
    pmdCheckActivate: '2. 检查当前激活状态，未激活则执行无交互激活',
    pmdLocaleWifiConn: '3. 预设系统语言、地区并关闭 Wi-Fi usbmux 无线连接',
    pmdPushWifi: '4. 推送自动加入的 Wi-Fi 描述文件（无密码时将 WPA 改为 NONE）',
    pmdVerifyWifi: '校验已安装描述文件（PayloadDisplayName = "WiFi Profile For <SSID>"）',
    pmdCloudPlist: '5. 生成 CloudConfiguration plist 并写入 MCInstall 以跳过设置向导',
    pmdNotify: '6. 广播 Setup Assistant 退出通知（无需重启设备）',

    pyHeadlessDoc: '无交互激活：优先 Tunnel1 Session 握手，旧机型自动回退 lockdown Activate。',
    pyWifiDoc: '推送自动加入 Wi-Fi 描述文件（遇 4099 / profiled 瞬态失效自动重试最多 3 次）。',
    pyStep1: '1. 无交互激活',
    pyStep2: '2. 预设语言、地区、时区与 Wi-Fi usbmux 开关',
    pyStep3: '3. 推送 Wi-Fi 描述文件（可选）',
    pyStep4: '4. 通过 MCInstall 写入 CloudConfiguration 跳过设置向导',
    pyStep5: '5. 写入完成标记并广播退出通知',
    pyStep6: '6. 后置验证 SpringBoard 与 SetupDone',

    libEraseList: '1. 获取目标设备 UDID',
    libEraseOptA1: '方式 A（推荐，macOS）：通过 Apple Configurator CLI (cfgutil) 触发 MCInstall EraseDevice',
    libEraseOptA2: '不会重刷固件，速度最快，需先安装 Apple Configurator 并启用命令行工具',
    libEraseOptB1: '方式 B（纯 libimobiledevice / idevicerestore）：完整抹除并刷机恢复最新系统',
    libEraseOptB2: '注意：-e 表示抹除所有数据（erase），需要下载对应 IPSW 固件',
    libEraseExtra: '常用辅助指令（重启 / 关机 / 进入恢复模式）：',

    pmdEraseList: '查看目标设备 UDID',
    pmdEraseRun: '触发设备抹除（默认保留 eSIM 套餐并禁用靠近快速设置）',
    pmdEraseNoPlan: '如需同时清除 eSIM 套餐，替换为：',

    pyEraseDoc: '通过 MCInstall 下发 EraseDevice 指令抹除指定 iOS 设备。',
    pyEraseFallback: '兼容旧版 pymobiledevice3：直接发送原始 EraseDevice plist',
    pyEraseDisconnected: '抹除请求生效后设备会立即断开 USB 连接，属于正常成功路径',
  },
  'zh-TW': {
    depsOptA: '方式 A：原生 C 工具鏈 (libimobiledevice + libideviceactivation)',
    depsOptAMac: 'macOS',
    depsOptALinux: 'Debian/Ubuntu',
    depsOptB: '方式 B：Python 工具鏈 (pymobiledevice3，支援 MCInstall Wi-Fi 描述檔 / CloudConfiguration / EraseDevice)',

    libListUdid: '1. 列出已連接的 USB 裝置 UDID',
    libCheckActivate: '2. 檢查目前啟用狀態，未啟用則呼叫 ideviceactivation 執行啟用',
    libPair: '3. 與裝置建立配對（若尚未配對）',
    libWifiTitle: '4. 推送 Wi-Fi .mobileconfig 描述檔（選填）',
    libWifiNote1: '註：原生 libimobiledevice 未內建 MCInstall CLI，macOS 可搭配 Apple Configurator (cfgutil)，',
    libWifiNote2: '    跨平台建議使用 pymobiledevice3 profile install-wifi-profile',
    libNotify: '5. 廣播 Setup Assistant 退出通知（無需重開機）',

    pmdListUdid: '1. 查看已連接裝置的 UDID（選填）',
    pmdCheckActivate: '2. 檢查目前啟用狀態，未啟用則執行無互動啟用',
    pmdLocaleWifiConn: '3. 預設系統語言、地區並關閉 Wi-Fi usbmux 無線連線',
    pmdPushWifi: '4. 推送自動加入的 Wi-Fi 描述檔（無密碼時將 WPA 改為 NONE）',
    pmdVerifyWifi: '驗證已安裝描述檔（PayloadDisplayName = "WiFi Profile For <SSID>"）',
    pmdCloudPlist: '5. 產生 CloudConfiguration plist 並寫入 MCInstall 以略過設定輔助程式',
    pmdNotify: '6. 廣播 Setup Assistant 退出通知（無需重開機）',

    pyHeadlessDoc: '無互動啟用：優先 Tunnel1 Session 交握，舊機型自動退回 lockdown Activate。',
    pyWifiDoc: '推送自動加入 Wi-Fi 描述檔（遇 4099 / profiled 暫時失效自動重試最多 3 次）。',
    pyStep1: '1. 無互動啟用',
    pyStep2: '2. 預設語言、地區、時區與 Wi-Fi usbmux 開關',
    pyStep3: '3. 推送 Wi-Fi 描述檔（選填）',
    pyStep4: '4. 透過 MCInstall 寫入 CloudConfiguration 略過設定輔助程式',
    pyStep5: '5. 寫入完成標記並廣播退出通知',
    pyStep6: '6. 後置驗證 SpringBoard 與 SetupDone',

    libEraseList: '1. 取得目標裝置 UDID',
    libEraseOptA1: '方式 A（推薦，macOS）：透過 Apple Configurator CLI (cfgutil) 觸發 MCInstall EraseDevice',
    libEraseOptA2: '不會重刷韌體，速度最快，需先安裝 Apple Configurator 並啟用命令列工具',
    libEraseOptB1: '方式 B（純 libimobiledevice / idevicerestore）：完整清除並刷機回復最新系統',
    libEraseOptB2: '注意：-e 表示清除所有資料（erase），需要下載對應 IPSW 韌體',
    libEraseExtra: '常用輔助指令（重啟 / 關機 / 進入回復模式）：',

    pmdEraseList: '查看目標裝置 UDID',
    pmdEraseRun: '觸發裝置清除（預設保留 eSIM 方案並停用靠近快速設定）',
    pmdEraseNoPlan: '若需同時清除 eSIM 方案，改為：',

    pyEraseDoc: '透過 MCInstall 發送 EraseDevice 指令清除指定 iOS 裝置。',
    pyEraseFallback: '相容舊版 pymobiledevice3：直接傳送原始 EraseDevice plist',
    pyEraseDisconnected: '清除請求生效後裝置會立即中斷 USB 連線，屬正常成功路徑',
  },
  en: {
    depsOptA: 'Option A: Native C toolchain (libimobiledevice + libideviceactivation)',
    depsOptAMac: 'macOS',
    depsOptALinux: 'Debian/Ubuntu',
    depsOptB: 'Option B: Python toolchain (pymobiledevice3, supports MCInstall Wi-Fi profiles / CloudConfiguration / EraseDevice)',

    libListUdid: '1. List connected USB device UDIDs',
    libCheckActivate: '2. Check activation state and activate via ideviceactivation if needed',
    libPair: '3. Pair with the device if not already paired',
    libWifiTitle: '4. Install Wi-Fi .mobileconfig profile (optional)',
    libWifiNote1: 'Note: Native libimobiledevice has no MCInstall CLI; on macOS use Apple Configurator (cfgutil),',
    libWifiNote2: '      or use pymobiledevice3 profile install-wifi-profile cross-platform.',
    libNotify: '5. Broadcast Setup Assistant exit notifications (no reboot required)',

    pmdListUdid: '1. List connected device UDIDs (optional)',
    pmdCheckActivate: '2. Check current activation state and activate headlessly if Unactivated',
    pmdLocaleWifiConn: '3. Preset language, locale, and disable wireless usbmux Wi-Fi connections',
    pmdPushWifi: '4. Install an auto-join Wi-Fi profile (use NONE when there is no password)',
    pmdVerifyWifi: 'Verify installed profile (PayloadDisplayName = "WiFi Profile For <SSID>")',
    pmdCloudPlist: '5. Generate CloudConfiguration plist and apply via MCInstall to skip Setup Assistant',
    pmdNotify: '6. Post Setup Assistant exit notifications (no reboot required)',

    pyHeadlessDoc: 'Headless activation: prefers Tunnel1 Session handshake, falls back to legacy lockdown Activate.',
    pyWifiDoc: 'Install auto-join Wi-Fi profile with up to 3 retries on transient 4099 / profiled errors.',
    pyStep1: '1. Headless activation',
    pyStep2: '2. Preset language, locale, timezone, and Wi-Fi usbmux flag',
    pyStep3: '3. Install Wi-Fi profile (optional)',
    pyStep4: '4. Write CloudConfiguration via MCInstall to skip Setup Assistant',
    pyStep5: '5. Set completion flags and broadcast exit notifications',
    pyStep6: '6. Post-verify SpringBoard and SetupDone',

    libEraseList: '1. Get target device UDID',
    libEraseOptA1: 'Option A (Recommended on macOS): Trigger MCInstall EraseDevice via Apple Configurator CLI (cfgutil)',
    libEraseOptA2: 'Fastest option without re-flashing firmware; requires Apple Configurator command-line tools',
    libEraseOptB1: 'Option B (Pure libimobiledevice / idevicerestore): Full wipe and IPSW firmware restore',
    libEraseOptB2: 'Note: -e erases all data and downloads the matching IPSW firmware',
    libEraseExtra: 'Useful helper commands (restart / shutdown / enter recovery):',

    pmdEraseList: 'List target device UDID',
    pmdEraseRun: 'Trigger device erase (preserves eSIM data plan and disables proximity setup by default)',
    pmdEraseNoPlan: 'To also wipe eSIM cellular plans, use:',

    pyEraseDoc: 'Send MCInstall EraseDevice command to wipe the target iOS device.',
    pyEraseFallback: 'Fallback for older pymobiledevice3 versions: send raw EraseDevice plist',
    pyEraseDisconnected: 'Device drops USB immediately when erase starts; this is the expected success path',
  },
  ja: {
    depsOptA: '方法 A：ネイティブ C ツールチェーン (libimobiledevice + libideviceactivation)',
    depsOptAMac: 'macOS',
    depsOptALinux: 'Debian/Ubuntu',
    depsOptB: '方法 B：Python ツールチェーン (pymobiledevice3、MCInstall Wi-Fi 構成 / CloudConfiguration / EraseDevice 対応)',

    libListUdid: '1. USB 接続されたデバイスの UDID 一覧を取得',
    libCheckActivate: '2. アクティベーション状態を確認し、未アクティベートなら ideviceactivation を実行',
    libPair: '3. 未ペアリングの場合はデバイスとペアリング',
    libWifiTitle: '4. Wi-Fi .mobileconfig プロファイルをインストール（任意）',
    libWifiNote1: '注：ネイティブ libimobiledevice には MCInstall CLI がないため、macOS では cfgutil を併用、',
    libWifiNote2: '    クロスプラットフォームでは pymobiledevice3 profile install-wifi-profile を推奨します',
    libNotify: '5. Setup Assistant 終了通知を送信（再起動不要）',

    pmdListUdid: '1. 接続デバイスの UDID を確認（任意）',
    pmdCheckActivate: '2. アクティベーション状態を確認し、未完了なら無人アクティベーションを実行',
    pmdLocaleWifiConn: '3. 言語・ロケールを設定し、Wi-Fi usbmux 接続を無効化',
    pmdPushWifi: '4. 自動接続 Wi-Fi プロファイルを配布（パスワードなしは WPA を NONE に変更）',
    pmdVerifyWifi: 'インストール済みプロファイルを確認（PayloadDisplayName = "WiFi Profile For <SSID>"）',
    pmdCloudPlist: '5. CloudConfiguration plist を生成し MCInstall 経由でセットアップをスキップ',
    pmdNotify: '6. Setup Assistant 終了通知を送信（再起動不要）',

    pyHeadlessDoc: '無人アクティベーション：Tunnel1 Session を優先し、旧機種は lockdown Activate へフォールバック。',
    pyWifiDoc: '自動接続 Wi-Fi プロファイルを配布（一時的な 4099 / profiled エラー時は最大 3 回リトライ）。',
    pyStep1: '1. 無人アクティベーション',
    pyStep2: '2. 言語・ロケール・タイムゾーンおよび Wi-Fi usbmux 設定',
    pyStep3: '3. Wi-Fi プロファイル配布（任意）',
    pyStep4: '4. MCInstall で CloudConfiguration を書き込みセットアップをスキップ',
    pyStep5: '5. 完了フラグの書き込みと終了通知の送信',
    pyStep6: '6. SpringBoard と SetupDone の事後検証',

    libEraseList: '1. 対象デバイスの UDID を取得',
    libEraseOptA1: '方法 A（macOS 推奨）：Apple Configurator CLI (cfgutil) で MCInstall EraseDevice を実行',
    libEraseOptA2: 'ファームウェア再書き込み不要で最速（Apple Configurator CLI の有効化が必要）',
    libEraseOptB1: '方法 B（純粋な libimobiledevice / idevicerestore）：完全消去＋最新 IPSW 復元',
    libEraseOptB2: '注意：-e は全データ消去を意味し、対応する IPSW のダウンロードが必要です',
    libEraseExtra: '補助コマンド（再起動 / シャットダウン / リカバリモード）：',

    pmdEraseList: '対象デバイスの UDID を確認',
    pmdEraseRun: 'デバイス初期化を実行（既定で eSIM 保持・クイックスタート無効）',
    pmdEraseNoPlan: 'eSIM プランも同時に消去する場合：',

    pyEraseDoc: 'MCInstall 経由で EraseDevice を送信し対象 iOS デバイスを初期化します。',
    pyEraseFallback: '旧版 pymobiledevice3 向けフォールバック：生 EraseDevice plist を直接送信',
    pyEraseDisconnected: '初期化開始と同時に USB が切断されるのが正常終了パスです',
  },
  fr: {
    depsOptA: 'Option A : Outils C natifs (libimobiledevice + libideviceactivation)',
    depsOptAMac: 'macOS',
    depsOptALinux: 'Debian/Ubuntu',
    depsOptB: 'Option B : Outils Python (pymobiledevice3, prend en charge MCInstall Wi-Fi / CloudConfiguration / EraseDevice)',

    libListUdid: '1. Lister les UDID des appareils connectés en USB',
    libCheckActivate: '2. Vérifier l’état d’activation et activer via ideviceactivation si nécessaire',
    libPair: '3. Appairer l’appareil s’il ne l’est pas encore',
    libWifiTitle: '4. Installer un profil Wi-Fi .mobileconfig (optionnel)',
    libWifiNote1: 'Remarque : libimobiledevice n’inclut pas de CLI MCInstall ; utilisez cfgutil sur macOS,',
    libWifiNote2: '           ou pymobiledevice3 profile install-wifi-profile en multiplateforme.',
    libNotify: '5. Envoyer les notifications de fin d’assistant de configuration (sans redémarrage)',

    pmdListUdid: '1. Lister les UDID des appareils connectés (optionnel)',
    pmdCheckActivate: '2. Vérifier l’état d’activation et lancer l’activation sans interaction',
    pmdLocaleWifiConn: '3. Définir la langue, les paramètres régionaux et désactiver usbmux Wi-Fi',
    pmdPushWifi: '4. Installer un profil Wi-Fi à connexion auto (utiliser NONE sans mot de passe)',
    pmdVerifyWifi: 'Vérifier le profil installé (PayloadDisplayName = "WiFi Profile For <SSID>")',
    pmdCloudPlist: '5. Générer CloudConfiguration plist et l’appliquer via MCInstall pour ignorer l’assistant',
    pmdNotify: '6. Diffuser les notifications de sortie de Setup Assistant (sans redémarrage)',

    pyHeadlessDoc: 'Activation sans interaction : préfère Tunnel1 Session, repli sur lockdown Activate.',
    pyWifiDoc: 'Installe un profil Wi-Fi auto-join avec 3 tentatives max en cas d’erreur transitoire 4099 / profiled.',
    pyStep1: '1. Activation sans interaction',
    pyStep2: '2. Langue, région, fuseau horaire et option usbmux Wi-Fi',
    pyStep3: '3. Installation du profil Wi-Fi (optionnel)',
    pyStep4: '4. Écriture de CloudConfiguration via MCInstall pour ignorer Setup Assistant',
    pyStep5: '5. Drapeaux de fin et notifications de sortie',
    pyStep6: '6. Vérification post-activation (SpringBoard et SetupDone)',

    libEraseList: '1. Récupérer l’UDID de l’appareil cible',
    libEraseOptA1: 'Option A (Recommandé sur macOS) : Déclencher EraseDevice via Apple Configurator CLI (cfgutil)',
    libEraseOptA2: 'Le plus rapide sans reflasher iOS ; nécessite les outils CLI d’Apple Configurator',
    libEraseOptB1: 'Option B (libimobiledevice / idevicerestore) : Effacement complet et restauration IPSW',
    libEraseOptB2: 'Remarque : -e efface toutes les données et télécharge le firmware IPSW',
    libEraseExtra: 'Commandes utiles (redémarrer / éteindre / mode récupération) :',

    pmdEraseList: 'Lister l’UDID de l’appareil cible',
    pmdEraseRun: 'Déclencher l’effacement (conserve l’eSIM et désactive le démarrage rapide)',
    pmdEraseNoPlan: 'Pour effacer également le forfait eSIM, utilisez :',

    pyEraseDoc: 'Envoie la commande MCInstall EraseDevice pour effacer l’appareil iOS cible.',
    pyEraseFallback: 'Repli pour anciennes versions de pymobiledevice3 : envoi du plist brut',
    pyEraseDisconnected: 'L’appareil coupe l’USB dès le début de l’effacement : comportement normal',
  },
  es: {
    depsOptA: 'Opción A: Herramientas C nativas (libimobiledevice + libideviceactivation)',
    depsOptAMac: 'macOS',
    depsOptALinux: 'Debian/Ubuntu',
    depsOptB: 'Opción B: Herramientas Python (pymobiledevice3, soporta perfiles Wi-Fi MCInstall / CloudConfiguration / EraseDevice)',

    libListUdid: '1. Listar los UDID de los dispositivos USB conectados',
    libCheckActivate: '2. Comprobar estado de activación y activar con ideviceactivation si hace falta',
    libPair: '3. Emparejar el dispositivo si aún no está emparejado',
    libWifiTitle: '4. Instalar perfil Wi-Fi .mobileconfig (opcional)',
    libWifiNote1: 'Nota: libimobiledevice no incluye CLI de MCInstall; en macOS usa cfgutil,',
    libWifiNote2: '      o pymobiledevice3 profile install-wifi-profile en cualquier plataforma.',
    libNotify: '5. Enviar notificaciones de salida del asistente de configuración (sin reiniciar)',

    pmdListUdid: '1. Listar UDID de dispositivos conectados (opcional)',
    pmdCheckActivate: '2. Comprobar estado de activación y activar en modo desatendido',
    pmdLocaleWifiConn: '3. Configurar idioma, región y desactivar conexiones usbmux por Wi-Fi',
    pmdPushWifi: '4. Instalar perfil Wi-Fi con conexión automática (usa NONE si no tiene contraseña)',
    pmdVerifyWifi: 'Verificar perfil instalado (PayloadDisplayName = "WiFi Profile For <SSID>")',
    pmdCloudPlist: '5. Generar CloudConfiguration plist y aplicarlo vía MCInstall para omitir el asistente',
    pmdNotify: '6. Publicar notificaciones de salida de Setup Assistant (sin reiniciar)',

    pyHeadlessDoc: 'Activación desatendida: prioriza Tunnel1 Session y recurre a lockdown Activate en equipos antiguos.',
    pyWifiDoc: 'Instala perfil Wi-Fi auto-join con hasta 3 reintentos ante errores transitorios 4099 / profiled.',
    pyStep1: '1. Activación desatendida',
    pyStep2: '2. Idioma, región, zona horaria y ajuste de usbmux Wi-Fi',
    pyStep3: '3. Instalación de perfil Wi-Fi (opcional)',
    pyStep4: '4. Escribir CloudConfiguration vía MCInstall para omitir Setup Assistant',
    pyStep5: '5. Marcar finalización y enviar notificaciones de salida',
    pyStep6: '6. Verificación posterior con SpringBoard y SetupDone',

    libEraseList: '1. Obtener el UDID del dispositivo objetivo',
    libEraseOptA1: 'Opción A (Recomendada en macOS): Ejecutar EraseDevice con Apple Configurator CLI (cfgutil)',
    libEraseOptA2: 'Más rápido y sin reinstalar firmware; requiere las herramientas CLI de Apple Configurator',
    libEraseOptB1: 'Opción B (libimobiledevice / idevicerestore): Borrado completo y restauración IPSW',
    libEraseOptB2: 'Nota: -e borra todos los datos y descarga el firmware IPSW correspondiente',
    libEraseExtra: 'Comandos auxiliares útiles (reiniciar / apagar / modo recuperación):',

    pmdEraseList: 'Listar UDID del dispositivo objetivo',
    pmdEraseRun: 'Ejecutar borrado (conserva el plan eSIM y desactiva inicio rápido por defecto)',
    pmdEraseNoPlan: 'Para borrar también los planes eSIM, usa:',

    pyEraseDoc: 'Envía el comando MCInstall EraseDevice para borrar el dispositivo iOS indicado.',
    pyEraseFallback: 'Compatibilidad con pymobiledevice3 antiguo: enviar plist EraseDevice sin procesar',
    pyEraseDisconnected: 'El dispositivo desconecta el USB al iniciar el borrado; es el resultado esperado',
  },
  it: {
    depsOptA: 'Opzione A: Toolchain C nativa (libimobiledevice + libideviceactivation)',
    depsOptAMac: 'macOS',
    depsOptALinux: 'Debian/Ubuntu',
    depsOptB: 'Opzione B: Toolchain Python (pymobiledevice3, supporta profili Wi-Fi MCInstall / CloudConfiguration / EraseDevice)',

    libListUdid: '1. Elenca gli UDID dei dispositivi USB collegati',
    libCheckActivate: '2. Controlla lo stato di attivazione e attiva tramite ideviceactivation se necessario',
    libPair: '3. Associa il dispositivo se non è ancora abbinato',
    libWifiTitle: '4. Installa profilo Wi-Fi .mobileconfig (opzionale)',
    libWifiNote1: 'Nota: libimobiledevice non include una CLI MCInstall; su macOS usa cfgutil,',
    libWifiNote2: '      oppure pymobiledevice3 profile install-wifi-profile su tutte le piattaforme.',
    libNotify: '5. Invia le notifiche di chiusura di Setup Assistant (senza riavvio)',

    pmdListUdid: '1. Elenca gli UDID dei dispositivi collegati (opzionale)',
    pmdCheckActivate: '2. Controlla lo stato e avvia l’attivazione automatica se non attivo',
    pmdLocaleWifiConn: '3. Imposta lingua, area geografica e disabilita usbmux via Wi-Fi',
    pmdPushWifi: '4. Installa profilo Wi-Fi con connessione automatica (usa NONE senza password)',
    pmdVerifyWifi: 'Verifica profilo installato (PayloadDisplayName = "WiFi Profile For <SSID>")',
    pmdCloudPlist: '5. Genera CloudConfiguration plist e applicalo via MCInstall per saltare la configurazione',
    pmdNotify: '6. Invia le notifiche di uscita da Setup Assistant (senza riavvio)',

    pyHeadlessDoc: 'Attivazione automatica: preferisce Tunnel1 Session, con fallback a lockdown Activate.',
    pyWifiDoc: 'Installa profilo Wi-Fi auto-join con fino a 3 tentativi su errori transitori 4099 / profiled.',
    pyStep1: '1. Attivazione automatica',
    pyStep2: '2. Lingua, area, fuso orario e opzione usbmux Wi-Fi',
    pyStep3: '3. Installazione profilo Wi-Fi (opzionale)',
    pyStep4: '4. Scrittura CloudConfiguration via MCInstall per saltare Setup Assistant',
    pyStep5: '5. Imposta flag di completamento e invia notifiche di uscita',
    pyStep6: '6. Verifica finale con SpringBoard e SetupDone',

    libEraseList: '1. Ottieni l’UDID del dispositivo di destinazione',
    libEraseOptA1: 'Opzione A (Consigliata su macOS): Avvia EraseDevice con Apple Configurator CLI (cfgutil)',
    libEraseOptA2: 'Più veloce senza reinstallare il firmware; richiede gli strumenti CLI di Apple Configurator',
    libEraseOptB1: 'Opzione B (libimobiledevice / idevicerestore): Inizializzazione completa e ripristino IPSW',
    libEraseOptB2: 'Nota: -e cancella tutti i dati e scarica il firmware IPSW corrispondente',
    libEraseExtra: 'Comandi utili (riavvio / spegnimento / modalità recupero):',

    pmdEraseList: 'Elenca l’UDID del dispositivo di destinazione',
    pmdEraseRun: 'Avvia l’inizializzazione (mantiene il piano eSIM e disabilita Avvio rapido)',
    pmdEraseNoPlan: 'Per cancellare anche i piani eSIM, usa:',

    pyEraseDoc: 'Invia il comando MCInstall EraseDevice per inizializzare il dispositivo iOS.',
    pyEraseFallback: 'Fallback per versioni precedenti di pymobiledevice3: invio plist EraseDevice',
    pyEraseDisconnected: 'Il dispositivo interrompe subito l’USB all’avvio del ripristino: esito normale',
  },
}
