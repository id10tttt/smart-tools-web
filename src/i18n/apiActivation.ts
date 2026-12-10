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
