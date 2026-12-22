import type { Locale, Translations } from './types'

const STORAGE_KEY = 'giggle-locale'

export function detectInitialLocale(): Locale {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Locale | null
      if (saved && saved in translations) {
        return saved
      }
    } catch {
      // ignore storage errors
    }
  }

  if (typeof navigator !== 'undefined') {
    const candidates = navigator.languages?.length ? navigator.languages : [navigator.language]
    for (const raw of candidates) {
      if (!raw) continue
      const lower = raw.toLowerCase()
      if (lower.startsWith('zh')) {
        if (lower.includes('tw') || lower.includes('hk') || lower.includes('mo') || lower.includes('hant')) {
          return 'zh-TW'
        }
        return 'zh-CN'
      }
      if (lower.startsWith('ja')) return 'ja'
      if (lower.startsWith('fr')) return 'fr'
      if (lower.startsWith('es')) return 'es'
      if (lower.startsWith('it')) return 'it'
      if (lower.startsWith('en')) return 'en'
    }
  }

  return 'en'
}

export function saveLocale(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // ignore
  }
}

export const translations: Record<Locale, Translations> = {
  en: {
    meta: {
      pageTitle: 'Giggle — Software Downloads',
    },
    nav: {
      desktop: 'Desktop',
      mobile: 'Mobile & PDA',
      capabilities: 'Suite',
      guide: 'Q&A',
      home: 'Back to Home',
      toggleTheme: 'Switch color theme',
      selectLanguage: 'Select language',
    },
    hero: {
      liveRelease: 'Latest Release',
      loadingRelease: 'Syncing release manifest…',
      titleLine1: 'One unified suite for',
      titleHighlight: 'Desktop, PDA & Quality Inspection',
      subtitle:
        'Download official Giggle builds for macOS, Windows, Linux, Android warehouse PDAs, and iOS inspection devices — always synced with our latest verified releases.',
      recommendedFor: 'Detected for your device',
      downloadFor: 'Download for',
      openAppStore: 'Open on App Store',
      allPlatforms: 'All platforms',
      updatedAt: 'Updated',
      trustSigned: 'Signed & Notarized',
      trustSha256: 'SHA-256 Verified',
      trustAutoUpdate: 'Built-in Auto-Updater',
      showcasePrev: 'Previous feature',
      showcaseNext: 'Next feature',
      showcasePause: 'Pause slideshow',
      showcasePlay: 'Play slideshow',
      showcaseSlides: [
        {
          id: 'activate-reset',
          tab: 'Auto-Activate & Reset',
          windowTitle: 'Giggle Workstation · Activate & Reset',
          caption:
            'Plug-and-play bulk activation and device reset with automatic Wi-Fi provisioning, app installation, QC plan assignment, and post-activation shutdown.',
          alt: 'Giggle Desktop Activate & Reset workstation showing auto-activate, Wi-Fi provisioning, inspection plan, and connected iPhone 13',
        },
        {
          id: 'label-printing',
          tab: 'Auto Label Printing',
          windowTitle: 'Giggle Workstation · Label Printing',
          caption:
            'Live USB device readout paired with one-click or automatic thermal label printing, custom templates, 203/300 DPI support, and auto-erase/shutdown workflows.',
          alt: 'Giggle Desktop Label Printing workspace showing live iPhone readout, auto-print toggles, and barcode label preview',
        },
        {
          id: 'activate-print-label',
          tab: 'Print Labels on Activation',
          windowTitle: 'Giggle Workstation · Print Label',
          caption:
            'Print IMEI, S/N barcodes, model, color, region variant, battery health, and cycle count labels directly inside the activation workflow.',
          alt: 'Giggle Desktop Print Label dialog inside Activate & Reset with IMEI and serial barcode preview',
        },
        {
          id: 'idevice-inspect',
          tab: 'USB Readout & Quick Reset',
          windowTitle: 'Giggle Workstation · iDevice',
          caption:
            'Instant USB hardware diagnostics — UDID, IMEI/IMEI2, serial number, battery health, and cycle count — with one-click Activate and Reset actions.',
          alt: 'Giggle Desktop iDevice USB diagnostics view displaying iPhone 13 battery health, identity fields, and Activate/Reset buttons',
        },
      ],
    },
    platforms: {
      macos_arm64: 'macOS (Apple Silicon)',
      macos_arm64_sub: 'M-series (arm64)',
      macos_x86_64: 'macOS (Intel)',
      macos_x86_64_sub: 'x86_64',
      win: 'Windows',
      win_sub: 'Windows 10 / 11 (64-bit)',
      linux: 'Linux',
      linux_sub: 'Ubuntu / Debian (x86_64)',
      android: 'Android PDA',
      ios: 'iOS App Store',
    },
    desktop: {
      badge: 'Desktop Workstation',
      title: 'Giggle Desktop',
      subtitle:
        'Fast, reliable desktop workstation for device diagnostics, warehouse receiving, outbound operations, and automated label printing across macOS, Windows, and Linux.',
      primaryInstaller: 'Recommended Installer',
      portableZip: 'Portable / Auto-Update ZIP',
      downloadInstaller: 'Download Installer',
      downloadZip: 'Download ZIP',
      versionLabel: 'Version',
      buildTimeLabel: 'Built',
      sha256Label: 'SHA-256',
      copySha256: 'Copy SHA-256',
      copied: 'Copied',
      macChipTip: 'Not sure which Mac chip you have? Click the Apple menu () → About This Mac → Chip / Processor.',
      linuxTip: 'Extract the ZIP archive and run ./giggle/giggle. Ensure libimobiledevice and usbmuxd are installed if using USB device workflows.',
      unavailable: 'Package currently unavailable',
      manifestError: 'Unable to load desktop release manifest.',
      retry: 'Retry',
      features: [
        'Multi-device USB inspection & diagnostics',
        'Warehouse receiving, inventory & label printing',
        'Built-in integrity-verified auto-updater',
      ],
    },
    android: {
      badge: 'Warehouse Handheld',
      title: 'Giggle PDA',
      subtitle:
        'Native Kotlin & Jetpack Compose warehouse client engineered for handheld barcode scanners and high-throughput floor operations.',
      requirement: 'Android 8.0+ (API 26)',
      downloadZip: 'Download Release ZIP',
      downloadApk: 'Download APK',
      scanQr: 'Scan on PDA',
      scanHint: 'Scan with your PDA camera or browser to download directly.',
      zipNote: 'Distributed as a signed ZIP archive containing giggle.apk. Unzip on the device to install; future updates are handled automatically in-app.',
      wechatWarning: 'WeChat browser blocks package downloads. Tap the top-right menu (···) and choose "Open in Browser".',
      manifestError: 'Unable to load Android release manifest.',
      retry: 'Retry',
    },
    ios: {
      badge: 'Mobile Quality Inspection',
      title: 'Giggle Check',
      subtitle:
        'Dedicated iOS quality inspection software for fast hardware verification, grading workflows, and standardized QA reporting.',
      requirement: 'iOS · Official App Store',
      downloadOnAppStore: 'Download on App Store',
      storefrontLabel: 'Storefront',
      scanQr: 'Scan on iPhone / iPad',
      scanHint: 'Point your iOS camera at the QR code to open the App Store listing.',
      cnNoticeTitle: 'Not available on China Mainland App Store',
      cnNoticeBody: 'Giggle Check is currently published outside China Mainland. This link routes to the US App Store — please sign in with a non-Mainland Apple ID to download.',
      desktopPairNote: 'Due to iOS system restrictions, the mobile app cannot read IMEI or serial number directly. Pair with Giggle Desktop to read IMEI and full device identifiers.',
    },
    capabilities: {
      eyebrow: 'Connected Ecosystem',
      title: 'Built for every stage of device operations',
      subtitle: 'Seamless collaboration across desktop stations, warehouse handhelds, and iOS QA devices.',
      items: [
        {
          tag: 'Desktop · macOS / Win / Linux',
          title: 'Workstation & Label Printing',
          description: 'Unified desktop client for receiving, outbound shipping, device queries, and customizable thermal label templates.',
        },
        {
          tag: 'Android · PDA Handheld',
          title: 'Fast Warehouse Scanning',
          description: 'Optimized for rugged Android PDAs with hardware barcode triggers, offline-resilient logs, and one-tap verified updates.',
        },
        {
          tag: 'iOS · App Store',
          title: 'Precision Quality Inspection',
          description: 'Streamlined iOS inspection app designed for consistent grading checks and rapid QA sign-off on the floor.',
        },
      ],
    },
    guide: {
      eyebrow: 'Quick Help',
      title: 'Q&A',
      subtitle: 'Frequently asked questions about installation, verification, and device diagnostics.',
      items: [
        {
          question: 'Why does the detected phone battery health differ from iOS Settings or other tools?',
          answer: 'Giggle Desktop calculates battery health from the device’s raw diagnostics fields using the ratio of current max charge capacity to design capacity: NominalChargeCapacity / DesignCapacity × 100% (falling back to AppleRawMaxCapacity or FullChargeCapacity if NominalChargeCapacity is unavailable). Because iOS Settings uses Apple’s internal calibrated estimate and different tools may read different capacity fields or apply different rounding rules, a slight difference is normal.',
        },
        {
          question: 'How do I choose between macOS Apple Silicon and Intel?',
          answer: 'Click the Apple icon in the top-left corner of your screen and open "About This Mac". If you see an Apple M-series chip, download Apple Silicon (arm64). If it says Intel, download Intel (x86_64).',
        },
        {
          question: 'How do I install Giggle PDA on a new Android device?',
          answer: 'Scan the Android QR code with your PDA browser to download the release package. If a .zip file is downloaded, extract it using your file manager and tap giggle.apk to install (enable "Install unknown apps" if prompted). Subsequent releases update automatically inside the app.',
        },
        {
          question: 'Why does the iOS App Store show "Not Available in Your Country or Region"?',
          answer: 'Giggle Check is not currently listed on the China Mainland App Store. Please switch to an Apple ID registered in another region (such as US, Hong Kong, Japan, or Europe) to download it.',
        },
        {
          question: 'How do I verify the SHA-256 checksum of a downloaded file?',
          answer: 'On macOS or Linux, run "shasum -a 256 <file>" in Terminal. On Windows PowerShell, run "Get-FileHash <file> -Algorithm SHA256" and compare the output with the SHA-256 shown on this page.',
        },
      ],
    },
    footer: {
      tagline: 'Cross-platform software suite for smart device operations.',
      copyright: 'All rights reserved.',
    },
  },

  'zh-CN': {
    meta: {
      pageTitle: 'Giggle — 软件下载中心',
    },
    nav: {
      desktop: '桌面端',
      mobile: '移动端与 PDA',
      capabilities: '产品矩阵',
      guide: 'Q&A',
      home: '返回主页',
      toggleTheme: '切换亮暗主题',
      selectLanguage: '选择语言',
    },
    hero: {
      liveRelease: '最新版本已同步',
      loadingRelease: '正在同步最新发版清单…',
      titleLine1: '全平台协同套件，覆盖',
      titleHighlight: '桌面工作站、仓储 PDA 与 iOS 质检',
      subtitle:
        '一站式获取 Giggle 官方正式版安装包，支持 macOS（Apple Silicon / Intel）、Windows、Linux、Android 仓储 PDA 与 iOS 质检端，版本信息与云端发版清单实时同步。',
      recommendedFor: '已为当前设备匹配',
      downloadFor: '立即下载',
      openAppStore: '前往 App Store 下载',
      allPlatforms: '查看全部平台',
      updatedAt: '更新时间',
      trustSigned: '官方签名公证',
      trustSha256: 'SHA-256 完整性校验',
      trustAutoUpdate: '内置自动更新',
      showcasePrev: '上一张功能预览',
      showcaseNext: '下一张功能预览',
      showcasePause: '暂停轮播',
      showcasePlay: '继续轮播',
      showcaseSlides: [
        {
          id: 'activate-reset',
          tab: '自动激活与重置',
          windowTitle: 'Giggle Workstation · Activate & Reset',
          caption:
            '插线即自动批量激活与重置设备，支持自动下发 Wi-Fi、自动安装质检 App、指定质检方案与激活后自动关机。',
          alt: 'Giggle 桌面端自动激活与重置界面，展示自动激活、Wi-Fi 配置、质检方案及已连接的 iPhone 13',
        },
        {
          id: 'label-printing',
          tab: '批量自动打标',
          windowTitle: 'Giggle Workstation · Label Printing',
          caption:
            'USB 直读设备参数并联动热敏打印机自动打标，支持自定义模板、203/300 DPI 切换以及自动抹机与关机流水线。',
          alt: 'Giggle 桌面端本地打标工作台，展示实时设备参数、自动打标开关与条码标签预览',
        },
        {
          id: 'activate-print-label',
          tab: '激活页一键打标',
          windowTitle: 'Giggle Workstation · Print Label',
          caption:
            '在激活窗口内即可直接调起打印，实时渲染 IMEI/S/N 条码、机型容量、颜色版本与电池健康循环次数标签。',
          alt: 'Giggle 激活与重置窗口内的打印标签弹窗，展示 IMEI 与序列号条码预览',
        },
        {
          id: 'idevice-inspect',
          tab: '设备直读与快捷重置',
          windowTitle: 'Giggle Workstation · iDevice',
          caption:
            '连接即读取 UDID、IMEI/IMEI2、序列号、电池健康度与循环次数等完整硬件信息，并支持一键激活与重置。',
          alt: 'Giggle 桌面端 iDevice 设备直读界面，展示 iPhone 13 电池健康度、身份信息与快捷激活重置按钮',
        },
      ],
    },
    platforms: {
      macos_arm64: 'macOS (Apple Silicon)',
      macos_arm64_sub: 'M 系列芯片 (arm64)',
      macos_x86_64: 'macOS (Intel)',
      macos_x86_64_sub: 'x86_64 架构',
      win: 'Windows',
      win_sub: 'Windows 10 / 11 (64位)',
      linux: 'Linux',
      linux_sub: 'Ubuntu / Debian (x86_64)',
      android: 'Android PDA',
      ios: 'iOS App Store',
    },
    desktop: {
      badge: '桌面工作站',
      title: 'Giggle 桌面端',
      subtitle:
        '面向设备检测、采购收货、出入库管理与标签打印的高效桌面客户端，全面支持 macOS、Windows 与 Linux。',
      primaryInstaller: '推荐安装程序',
      portableZip: '绿色便携 / 更新包 (ZIP)',
      downloadInstaller: '下载安装程序',
      downloadZip: '下载 ZIP 包',
      versionLabel: '当前版本',
      buildTimeLabel: '发布时间',
      sha256Label: 'SHA-256 校验值',
      copySha256: '复制 SHA-256',
      copied: '已复制',
      macChipTip: '不确定 Mac 芯片类型？点击屏幕左上角苹果图标 →「关于本机」→ 查看芯片或处理器信息。',
      linuxTip: '解压 ZIP 后运行 ./giggle/giggle 启动；如需连接移动设备，请确保系统已安装 libimobiledevice 与 usbmuxd。',
      unavailable: '当前平台暂未发布安装包',
      manifestError: '桌面端版本清单加载失败，请稍后重试。',
      retry: '重新加载',
      features: [
        '多设备 USB 检测与基础信息采集',
        '采购收货、库位盘点与热敏标签打印',
        '内置 SHA-256 校验与一键自动更新',
      ],
    },
    android: {
      badge: '仓储手持终端',
      title: 'Giggle PDA（智能仓储）',
      subtitle:
        '基于原生 Kotlin 与 Jetpack Compose 打造的仓储作业客户端，专为工业扫码 PDA 与高频现场作业优化。',
      requirement: 'Android 8.0 及以上（API 26+）',
      downloadZip: '下载正式版 ZIP',
      downloadApk: '下载 APK 安装包',
      scanQr: 'PDA 扫码下载',
      scanHint: '使用 PDA 相机或系统浏览器扫码即可直接下载。',
      zipNote: '当前通过签名 ZIP 包分发（内含 giggle.apk），首次安装请解压后点击 giggle.apk 安装；后续版本支持应用内自动检测与升级。',
      wechatWarning: '检测到微信内置浏览器，可能会拦截安装包下载。请点击右上角「···」选择「在浏览器中打开」。',
      manifestError: 'Android 版本清单加载失败，请稍后重试。',
      retry: '重新加载',
    },
    ios: {
      badge: '移动质检终端',
      title: 'Giggle Check（iOS 质检）',
      subtitle:
        '专为 iOS 设备打造的移动质检软件，提供标准化硬件检测、定级流程与高效质检记录。',
      requirement: 'iOS · 官方 App Store 分发',
      downloadOnAppStore: '前往 App Store 下载',
      storefrontLabel: '商店区域',
      scanQr: 'iPhone / iPad 扫码下载',
      scanHint: '使用 iOS 系统相机扫描二维码，直接打开 App Store 页面。',
      cnNoticeTitle: '暂未上架中国大陆 App Store',
      cnNoticeBody: '该软件目前仅在中国大陆以外的 App Store 上架，当前链接已自动指向美区（US）商店。请使用非大陆地区（如美区、港区等）Apple ID 登录下载。',
      desktopPairNote: '受 iOS 系统限制，手机端无法直接获取 IMEI、序列号等设备识别信息，需配合 Giggle 桌面端一起使用。',
    },
    capabilities: {
      eyebrow: '全端协同体系',
      title: '覆盖设备流转的每一个关键环节',
      subtitle: '从桌面工作站到仓库手持 PDA，再到 iOS 移动质检端，数据与流程无缝衔接。',
      items: [
        {
          tag: '桌面端 · macOS / Win / Linux',
          title: '桌面作业与标签打印',
          description: '集收货、出库、库存查询、质检录入与自定义模板打印于一体，适配多系统工作站。',
        },
        {
          tag: 'Android · 仓储 PDA',
          title: '高频扫码与现场作业',
          description: '深度适配手持 PDA 扫码作业，内置本地运行日志与完整性校验更新机制，稳定可靠。',
        },
        {
          tag: 'iOS · App Store',
          title: '标准化移动质检',
          description: '面向质检人员的专用 iOS 客户端，流程清晰快捷，通过全球 App Store（非大陆区）便捷分发。',
        },
      ],
    },
    guide: {
      eyebrow: '常见问题',
      title: 'Q&A',
      subtitle: '关于各平台客户端安装、校验及设备检测的常见问题说明。',
      items: [
        {
          question: '为什么获取到的手机电池健康度与系统设置或其他工具有差异？',
          answer: 'Giggle 桌面端计算电池健康度使用的是设备底层诊断接口返回的「标称满充容量（当前剩余最大容量）」与「设计电池容量」，默认公式为 NominalChargeCapacity / DesignCapacity × 100%（当 NominalChargeCapacity 不可用时，依次回退使用 AppleRawMaxCapacity 或 FullChargeCapacity）。由于 iOS 系统设置中的“最大容量”采用了苹果内部校准算法，且不同工具选取的容量字段或取整方式可能不同，因此数值出现轻微差异属于正常现象。',
        },
        {
          question: 'macOS 如何区分 Apple Silicon 和 Intel 版本？',
          answer: '点击屏幕左上角苹果图标 →「关于本机」。若显示 Apple M 系列芯片，请选择 Apple Silicon（arm64）版本；若显示 Intel 处理器，请选择 Intel（x86_64）版本。',
        },
        {
          question: '新 Android PDA 如何首次安装？',
          answer: '使用 PDA 浏览器扫描页面上的 Android 二维码下载更新包。若下载的是 .zip 文件，请在文件管理器中解压后点击 giggle.apk 完成安装（按提示开启“允许安装未知应用”）。安装完成后，后续新版本可在应用内自动更新。',
        },
        {
          question: '为什么 iOS 打开 App Store 提示“此 App 目前在您所在的国家或地区不可用”？',
          answer: 'Giggle Check 暂未上架中国大陆 App Store。请在 iPhone 的 App Store 中切换至非大陆地区（如美区、港区、日区等）的 Apple ID 后重新点击本页链接或扫码下载。',
        },
        {
          question: '如何校验下载文件的 SHA-256？',
          answer: '在 macOS / Linux 终端执行 shasum -a 256 <文件名>，或在 Windows PowerShell 中执行 Get-FileHash <文件名> -Algorithm SHA256，与页面展示的校验值比对一致即可确认文件完整无篡改。',
        },
      ],
    },
    footer: {
      tagline: '面向智能设备流转与仓储质检的全平台软件套件。',
      copyright: '保留所有权利。',
    },
  },

  'zh-TW': {
    meta: {
      pageTitle: 'Giggle — 軟體下載中心',
    },
    nav: {
      desktop: '桌面端',
      mobile: '行動端與 PDA',
      capabilities: '產品矩陣',
      guide: 'Q&A',
      home: '返回主頁',
      toggleTheme: '切換亮暗主題',
      selectLanguage: '選擇語言',
    },
    hero: {
      liveRelease: '最新版本已同步',
      loadingRelease: '正在同步最新發佈清單…',
      titleLine1: '跨平台整合套件，涵蓋',
      titleHighlight: '桌面工作站、倉儲 PDA 與 iOS 質檢',
      subtitle:
        '一站取得 Giggle 官方正式版安裝檔，支援 macOS（Apple Silicon / Intel）、Windows、Linux、Android 倉儲 PDA 與 iOS 質檢端，版本資訊與雲端清單即時同步。',
      recommendedFor: '已為目前裝置匹配',
      downloadFor: '立即下載',
      openAppStore: '前往 App Store 下載',
      allPlatforms: '檢視所有平台',
      updatedAt: '更新時間',
      trustSigned: '官方簽章公證',
      trustSha256: 'SHA-256 完整性驗證',
      trustAutoUpdate: '內建自動更新',
      showcasePrev: '上一張功能預覽',
      showcaseNext: '下一張功能預覽',
      showcasePause: '暫停輪播',
      showcasePlay: '繼續輪播',
      showcaseSlides: [
        {
          id: 'activate-reset',
          tab: '自動啟用與重置',
          windowTitle: 'Giggle Workstation · Activate & Reset',
          caption:
            '插線即自動批次啟用與重置裝置，支援自動下發 Wi-Fi、自動安裝質檢 App、指定質檢方案與啟用後自動關機。',
          alt: 'Giggle 桌面端自動啟用與重置介面，展示自動啟用、Wi-Fi 設定、質檢方案及已連接的 iPhone 13',
        },
        {
          id: 'label-printing',
          tab: '批次自動打標',
          windowTitle: 'Giggle Workstation · Label Printing',
          caption:
            'USB 直讀裝置參數並連動熱感應印表機自動打標，支援自訂範本、203/300 DPI 切換與自動抹機／關機流程。',
          alt: 'Giggle 桌面端本機打標工作台，展示即時裝置參數、自動打標開關與條碼標籤預覽',
        },
        {
          id: 'activate-print-label',
          tab: '啟用頁一鍵打標',
          windowTitle: 'Giggle Workstation · Print Label',
          caption:
            '在啟用視窗內即可直接列印標籤，即時預覽 IMEI／S/N 條碼、機型容量、顏色版本與電池健康循環次數。',
          alt: 'Giggle 啟用與重置視窗內的列印標籤視窗，展示 IMEI 與序號條碼預覽',
        },
        {
          id: 'idevice-inspect',
          tab: '裝置直讀與快捷重置',
          windowTitle: 'Giggle Workstation · iDevice',
          caption:
            '連接即讀取 UDID、IMEI/IMEI2、序號、電池健康度與循環次數等完整硬體資訊，並支援一鍵啟用與重置。',
          alt: 'Giggle 桌面端 iDevice 裝置直讀介面，展示 iPhone 13 電池健康度、身分資訊與快捷啟用重置按鈕',
        },
      ],
    },
    platforms: {
      macos_arm64: 'macOS (Apple Silicon)',
      macos_arm64_sub: 'M 系列晶片 (arm64)',
      macos_x86_64: 'macOS (Intel)',
      macos_x86_64_sub: 'x86_64 架構',
      win: 'Windows',
      win_sub: 'Windows 10 / 11 (64位元)',
      linux: 'Linux',
      linux_sub: 'Ubuntu / Debian (x86_64)',
      android: 'Android PDA',
      ios: 'iOS App Store',
    },
    desktop: {
      badge: '桌面工作站',
      title: 'Giggle 桌面端',
      subtitle:
        '專為裝置檢測、採購收貨、出入庫作業與標籤列印打造的高效桌面用戶端，支援 macOS、Windows 與 Linux。',
      primaryInstaller: '推薦安裝程式',
      portableZip: '免安裝 / 更新包 (ZIP)',
      downloadInstaller: '下載安裝程式',
      downloadZip: '下載 ZIP 壓縮檔',
      versionLabel: '目前版本',
      buildTimeLabel: '發佈時間',
      sha256Label: 'SHA-256 驗證碼',
      copySha256: '複製 SHA-256',
      copied: '已複製',
      macChipTip: '不確定 Mac 晶片類型？點選左上角蘋果圖示 →「關於這台 Mac」→ 檢視晶片或處理器資訊。',
      linuxTip: '解壓縮 ZIP 後執行 ./giggle/giggle 啟動；若需連接行動裝置，請先安裝 libimobiledevice 與 usbmuxd。',
      unavailable: '目前平台暫無可用安裝檔',
      manifestError: '無法載入桌面端版本清單，請稍後再試。',
      retry: '重新載入',
      features: [
        '多裝置 USB 檢測與硬體資訊擷取',
        '採購收貨、庫存盤點與標籤列印',
        '內建 SHA-256 驗證與自動更新機制',
      ],
    },
    android: {
      badge: '倉儲手持終端',
      title: 'Giggle PDA（智慧倉儲）',
      subtitle:
        '採用原生 Kotlin 與 Jetpack Compose 開發的倉儲作業用戶端，針對條碼掃描 PDA 與高頻現場作業最佳化。',
      requirement: 'Android 8.0 以上（API 26+）',
      downloadZip: '下載正式版 ZIP',
      downloadApk: '下載 APK 安裝檔',
      scanQr: 'PDA 掃碼下載',
      scanHint: '使用 PDA 相機或瀏覽器掃描 QR Code 即可直接下載。',
      zipNote: '目前以簽章 ZIP 壓縮檔發佈（內含 giggle.apk），首次安裝請解壓縮後點擊 giggle.apk 安裝；後續版本可於 App 內自動更新。',
      wechatWarning: '偵測到 WeChat 內建瀏覽器，可能會阻擋下載。請點擊右上角「···」並選擇「在瀏覽器中開啟」。',
      manifestError: '無法載入 Android 版本清單，請稍後再試。',
      retry: '重新載入',
    },
    ios: {
      badge: '行動質檢終端',
      title: 'Giggle Check（iOS 質檢）',
      subtitle:
        '專為 iOS 裝置設計的行動質檢軟體，提供標準化硬體檢測、分級流程與快速質檢回報。',
      requirement: 'iOS · 官方 App Store',
      downloadOnAppStore: '前往 App Store 下載',
      storefrontLabel: '商店地區',
      scanQr: 'iPhone / iPad 掃碼下載',
      scanHint: '使用 iOS 相機掃描 QR Code，直接開啟 App Store 頁面。',
      cnNoticeTitle: '未於中國大陸 App Store 上架',
      cnNoticeBody: '本軟體目前於中國大陸以外的 App Store 提供下載，請使用非中國大陸地區的 Apple ID 登入下載。',
      desktopPairNote: '受限於 iOS 系統規範，手機端無法直接讀取 IMEI、序號等裝置識別資訊，需搭配 Giggle 桌面端一起使用。',
    },
    capabilities: {
      eyebrow: '跨端協同體系',
      title: '串聯裝置流轉的每一個關鍵環節',
      subtitle: '從桌面工作站、倉儲手持 PDA 到 iOS 質檢終端，流程無縫銜接。',
      items: [
        {
          tag: '桌面端 · macOS / Win / Linux',
          title: '桌面作業與標籤列印',
          description: '整合收貨、出貨、庫存查詢與自訂熱感應標籤列印，全面支援跨平台工作站。',
        },
        {
          tag: 'Android · 倉儲 PDA',
          title: '高頻條碼掃描作業',
          description: '專為手持 PDA 打造，內建本機執行日誌與驗證更新流程，確保倉儲現場穩定運行。',
        },
        {
          tag: 'iOS · App Store',
          title: '標準化行動質檢',
          description: '專為質檢團隊設計的 iOS 應用，透過 App Store 快速部署與更新。',
        },
      ],
    },
    guide: {
      eyebrow: '常見問題',
      title: 'Q&A',
      subtitle: '關於各平台安裝、驗證與裝置檢測的常見問題說明。',
      items: [
        {
          question: '為什麼讀取到的手機電池健康度與系統設定或其他工具有差異？',
          answer: 'Giggle 桌面端計算電池健康度是依據裝置底層診斷資料中的「標稱滿充電量（目前剩餘最大容量）」與「設計電池容量」，預設公式為 NominalChargeCapacity / DesignCapacity × 100%（若 NominalChargeCapacity 無法取得，會依序回退使用 AppleRawMaxCapacity 或 FullChargeCapacity）。由於 iOS 系統設定採用 Apple 內部校準演算法，且不同工具採用的欄位與進位規則可能不同，因此出現輕微差異屬於正常現象。',
        },
        {
          question: '如何區分 macOS Apple Silicon 與 Intel 版本？',
          answer: '點擊螢幕左上角蘋果圖示 →「關於這台 Mac」。若顯示 Apple M 系列晶片，請選擇 Apple Silicon（arm64）；若顯示 Intel 處理器，請選擇 Intel（x86_64）。',
        },
        {
          question: '如何在新的 Android PDA 上首次安裝？',
          answer: '使用 PDA 瀏覽器掃描 Android QR Code 下載檔案。若下載的是 .zip 壓縮檔，請於檔案管理員解壓縮後點擊 giggle.apk 安裝（依提示開啟「允許安裝未知來源應用程式」）。後續版本將由 App 內建更新器自動處理。',
        },
        {
          question: '為什麼 iOS App Store 顯示「目前在您所在的國家或地區無法使用」？',
          answer: 'Giggle Check 未於中國大陸 App Store 上架。請切換至台灣、香港、美國、日本或其他地區的 Apple ID 即可正常下載。',
        },
        {
          question: '如何驗證下載檔案的 SHA-256？',
          answer: '在 macOS / Linux 終端機執行 shasum -a 256 <檔案名稱>，或在 Windows PowerShell 執行 Get-FileHash <檔案名稱> -Algorithm SHA256，並與本頁顯示的數值比對。',
        },
      ],
    },
    footer: {
      tagline: '面向智慧裝置流轉與倉儲質檢的跨平台軟體套件。',
      copyright: '保留所有權利。',
    },
  },

  ja: {
    meta: {
      pageTitle: 'Giggle — ソフトウェアダウンロード',
    },
    nav: {
      desktop: 'デスクトップ',
      mobile: 'モバイル・PDA',
      capabilities: '製品構成',
      guide: 'Q&A',
      home: 'ホームへ戻る',
      toggleTheme: 'テーマを切り替え',
      selectLanguage: '言語を選択',
    },
    hero: {
      liveRelease: '最新リリース同期済み',
      loadingRelease: '最新マニフェストを取得中…',
      titleLine1: 'すべての現場をつなぐ統合スイート',
      titleHighlight: 'デスクトップ・倉庫 PDA・iOS 検品',
      subtitle:
        'macOS（Apple Silicon / Intel）、Windows、Linux、Android 倉庫 PDA、iOS 検品アプリ向けの公式 Giggle ビルドを配信しています。常に最新の検証済みリリースと同期されます。',
      recommendedFor: 'ご利用の端末を自動判別',
      downloadFor: 'ダウンロード：',
      openAppStore: 'App Store で開く',
      allPlatforms: 'すべてのプラットフォーム',
      updatedAt: '更新日時',
      trustSigned: '署名・公証済み',
      trustSha256: 'SHA-256 検証済み',
      trustAutoUpdate: '自動アップデート対応',
      showcasePrev: '前の機能を表示',
      showcaseNext: '次の機能を表示',
      showcasePause: 'スライドショーを一時停止',
      showcasePlay: 'スライドショーを再生',
      showcaseSlides: [
        {
          id: 'activate-reset',
          tab: '自動アクティベーション＆リセット',
          windowTitle: 'Giggle Workstation · Activate & Reset',
          caption:
            '接続するだけで自動アクティベーション・一括リセットを実行。Wi-Fi 自動送信、アプリ自動導入、検査プラン指定、完了後シャットダウンに対応。',
          alt: 'Giggle Desktop の Activate & Reset 画面。自動アクティベーション、Wi-Fi 設定、検査プラン、接続済み iPhone 13 を表示',
        },
        {
          id: 'label-printing',
          tab: '自動ラベル印刷',
          windowTitle: 'Giggle Workstation · Label Printing',
          caption:
            'USB 端末情報のリアルタイム取得とサーマルラベル自動印刷を連携。カスタムテンプレート、203/300 DPI、自動消去・シャットダウンに対応。',
          alt: 'Giggle Desktop のラベル印刷ワークスペース。端末情報、自動印刷オプション、バーコードラベルプレビューを表示',
        },
        {
          id: 'activate-print-label',
          tab: 'アクティベーション画面から即印刷',
          windowTitle: 'Giggle Workstation · Print Label',
          caption:
            'アクティベーション画面から直接ラベル印刷を起動。IMEI・S/N バーコード、モデル、カラー、バッテリー健康度・充電回数を即時出力。',
          alt: 'Activate & Reset 画面内のラベル印刷ダイアログ。IMEI とシリアル番号のバーコードプレビューを表示',
        },
        {
          id: 'idevice-inspect',
          tab: 'USB 直読＆クイックリセット',
          windowTitle: 'Giggle Workstation · iDevice',
          caption:
            'UDID・IMEI/IMEI2・シリアル番号・バッテリー健康度・充電回数を即座に読み取り、ワンクリックでアクティベーションやリセットを実行。',
          alt: 'Giggle Desktop の iDevice 画面。iPhone 13 のバッテリー健康度、端末情報、Activate/Reset ボタンを表示',
        },
      ],
    },
    platforms: {
      macos_arm64: 'macOS (Apple Silicon)',
      macos_arm64_sub: 'M シリーズ (arm64)',
      macos_x86_64: 'macOS (Intel)',
      macos_x86_64_sub: 'x86_64',
      win: 'Windows',
      win_sub: 'Windows 10 / 11 (64-bit)',
      linux: 'Linux',
      linux_sub: 'Ubuntu / Debian (x86_64)',
      android: 'Android PDA',
      ios: 'iOS App Store',
    },
    desktop: {
      badge: 'デスクトップ環境',
      title: 'Giggle デスクトップ',
      subtitle:
        '端末検査、入出庫管理、在庫照会、ラベル印刷を統合したデスクトップクライアント。macOS / Windows / Linux に対応。',
      primaryInstaller: '推奨インストーラー',
      portableZip: 'ポータブル / 更新用 ZIP',
      downloadInstaller: 'インストーラーをダウンロード',
      downloadZip: 'ZIP をダウンロード',
      versionLabel: 'バージョン',
      buildTimeLabel: 'ビルド日時',
      sha256Label: 'SHA-256',
      copySha256: 'SHA-256 をコピー',
      copied: 'コピーしました',
      macChipTip: 'Mac のチップが不明な場合は、画面左上の Apple メニュー () →「この Mac について」からご確認ください。',
      linuxTip: 'ZIP を展開後、./giggle/giggle を実行してください。USB 端末連携には libimobiledevice と usbmuxd が必要です。',
      unavailable: '現在このプラットフォームのパッケージはありません',
      manifestError: 'デスクトップ版マニフェストの取得に失敗しました。',
      retry: '再試行',
      features: [
        '複数端末の USB 検査・情報取得',
        '入出庫・棚卸し・カスタムラベル印刷',
        '整合性チェック付き自動アップデーター内蔵',
      ],
    },
    android: {
      badge: '倉庫ハンディ端末',
      title: 'Giggle PDA',
      subtitle:
        'Kotlin / Jetpack Compose で構築された倉庫業務向けネイティブクライアント。バーコード PDA での高速作業に最適化。',
      requirement: 'Android 8.0 以上 (API 26+)',
      downloadZip: 'リリース ZIP をダウンロード',
      downloadApk: 'APK をダウンロード',
      scanQr: 'PDA で QR を読み取る',
      scanHint: 'PDA のカメラまたはブラウザでスキャンして直接ダウンロードできます。',
      zipNote: '署名済み ZIP（内部に giggle.apk を収録）で配布しています。初回導入時は展開して giggle.apk をインストールしてください。以降の更新はアプリ内で自動実行されます。',
      wechatWarning: 'WeChat 内蔵ブラウザではダウンロードが制限される場合があります。右上のメニューから標準ブラウザで開いてください。',
      manifestError: 'Android 版マニフェストの取得に失敗しました。',
      retry: '再試行',
    },
    ios: {
      badge: 'モバイル品質検査',
      title: 'Giggle Check',
      subtitle:
        'iOS 端末向けの品質検査アプリ。標準化されたハードウェアチェックと迅速な検品フローを実現します。',
      requirement: 'iOS · 公式 App Store',
      downloadOnAppStore: 'App Store で入手',
      storefrontLabel: 'ストア地域',
      scanQr: 'iPhone / iPad で読み取る',
      scanHint: 'iOS のカメラで QR コードを読み取ると App Store が開きます。',
      cnNoticeTitle: '中国本土の App Store では配信されていません',
      cnNoticeBody: '中国本土以外の App Store（米国・日本・香港など）の Apple ID を使用してダウンロードしてください。',
      desktopPairNote: 'iOS のシステム制限により、アプリ単体では IMEI やシリアル番号を取得できません。IMEI 等の取得には Giggle デスクトップ版と併用してください。',
    },
    capabilities: {
      eyebrow: '統合エコシステム',
      title: '端末オペレーションの全工程をサポート',
      subtitle: 'デスクトップ、倉庫 PDA、iOS 検品端末の間でシームレスに連携します。',
      items: [
        {
          tag: 'Desktop · macOS / Win / Linux',
          title: 'ワークステーション＆ラベル印刷',
          description: '入出荷、在庫照会、サーマルラベル印刷を単一のマルチプラットフォームアプリで完結。',
        },
        {
          tag: 'Android · 倉庫 PDA',
          title: '高速バーコード現場運用',
          description: '業務用 Android PDA に最適化。ローカルログ保持と安全な自動アップデートに対応。',
        },
        {
          tag: 'iOS · App Store',
          title: '高精度なモバイル検品',
          description: '検品担当者向けの専用 iOS アプリ。App Store からすぐに導入・最新化できます。',
        },
      ],
    },
    guide: {
      eyebrow: 'ヘルプ',
      title: 'Q&A',
      subtitle: '導入・ファイル検証・端末診断に関するよくある質問をまとめています。',
      items: [
        {
          question: '取得したスマートフォンのバッテリー最大容量（健康度）が iOS の設定や他ツールと異なるのはなぜですか？',
          answer: 'Giggle デスクトップでは、端末の診断データから「現在の公称満充電容量」と「設計容量」を読み取り、NominalChargeCapacity / DesignCapacity × 100% の式でバッテリー健康度を算出しています（NominalChargeCapacity が取得できない場合は AppleRawMaxCapacity、次に FullChargeCapacity にフォールバックします）。iOS の設定画面では Apple 独自の補正アルゴリズムが使われており、ツールごとに参照する項目や端数処理も異なるため、わずかな差異が生じるのは正常です。',
        },
        {
          question: 'macOS の Apple Silicon 版と Intel 版の見分け方は？',
          answer: '画面左上の Apple メニュー →「この Mac について」を開き、Apple M シリーズチップと表示されていれば Apple Silicon (arm64)、Intel と表示されていれば Intel (x86_64) を選択してください。',
        },
        {
          question: '新しい Android PDA に初回インストールするには？',
          answer: 'PDA のブラウザで Android 用 QR コードを読み取りダウンロードします。.zip の場合はファイルマネージャーで展開し、giggle.apk をタップしてインストールしてください（「提供元不明のアプリ」の許可が必要です）。',
        },
        {
          question: 'iOS の App Store で「現在この国または地域では入手できません」と表示される場合は？',
          answer: 'Giggle Check は中国本土の App Store には公開されていません。日本・米国・香港など中国本土以外の Apple ID に切り替えてダウンロードしてください。',
        },
        {
          question: 'ダウンロードしたファイルの SHA-256 を確認する方法は？',
          answer: 'macOS / Linux ではターミナルで「shasum -a 256 <ファイル>」、Windows PowerShell では「Get-FileHash <ファイル> -Algorithm SHA256」を実行し、本ページの値と比較してください。',
        },
      ],
    },
    footer: {
      tagline: 'スマート端末運用と倉庫・検品業務のためのクロスプラットフォームスイート。',
      copyright: 'All rights reserved.',
    },
  },

  fr: {
    meta: {
      pageTitle: 'Giggle — Téléchargements logiciels',
    },
    nav: {
      desktop: 'Bureau',
      mobile: 'Mobile & PDA',
      capabilities: 'Suite',
      guide: 'Q&A',
      home: 'Accueil',
      toggleTheme: 'Changer de thème',
      selectLanguage: 'Choisir la langue',
    },
    hero: {
      liveRelease: 'Dernière version synchronisée',
      loadingRelease: 'Chargement du manifeste…',
      titleLine1: 'Une suite unifiée pour',
      titleHighlight: 'Bureau, PDA d’entrepôt & Contrôle qualité iOS',
      subtitle:
        'Téléchargez les versions officielles de Giggle pour macOS, Windows, Linux, PDA Android et terminaux iOS — toujours synchronisées avec nos dernières builds vérifiées.',
      recommendedFor: 'Détecté pour votre appareil',
      downloadFor: 'Télécharger pour',
      openAppStore: 'Ouvrir l’App Store',
      allPlatforms: 'Toutes les plateformes',
      updatedAt: 'Mis à jour',
      trustSigned: 'Signé & Notarisé',
      trustSha256: 'Vérifié SHA-256',
      trustAutoUpdate: 'Mise à jour automatique',
      showcasePrev: 'Fonctionnalité précédente',
      showcaseNext: 'Fonctionnalité suivante',
      showcasePause: 'Mettre le diaporama en pause',
      showcasePlay: 'Lire le diaporama',
      showcaseSlides: [
        {
          id: 'activate-reset',
          tab: 'Activation & Reset auto',
          windowTitle: 'Giggle Workstation · Activate & Reset',
          caption:
            'Activation et réinitialisation en lot dès le branchement : envoi Wi-Fi automatique, installation d’app, plan QC et arrêt après activation.',
          alt: 'Interface Activate & Reset de Giggle Desktop affichant l’activation auto, le Wi-Fi, le plan QC et un iPhone 13 connecté',
        },
        {
          id: 'label-printing',
          tab: 'Étiquetage automatique',
          windowTitle: 'Giggle Workstation · Label Printing',
          caption:
            'Lecture USB en direct couplée à l’impression thermique automatique, modèles personnalisés, 203/300 DPI et flux d’effacement/arrêt auto.',
          alt: 'Espace d’impression d’étiquettes Giggle Desktop avec lecture USB, options automatiques et aperçu du code-barres',
        },
        {
          id: 'activate-print-label',
          tab: 'Impression directe',
          windowTitle: 'Giggle Workstation · Print Label',
          caption:
            'Imprimez directement depuis l’écran d’activation les étiquettes avec codes-barres IMEI/S/N, modèle, couleur et santé batterie.',
          alt: 'Fenêtre d’impression d’étiquette dans Activate & Reset avec aperçu des codes-barres IMEI et S/N',
        },
        {
          id: 'idevice-inspect',
          tab: 'Lecture USB & Reset rapide',
          windowTitle: 'Giggle Workstation · iDevice',
          caption:
            'Diagnostic USB instantané — UDID, IMEI/IMEI2, numéro de série, santé et cycles batterie — avec boutons Activate et Reset en un clic.',
          alt: 'Vue iDevice de Giggle Desktop affichant les infos matérielles de l’iPhone 13 et les boutons Activate et Reset',
        },
      ],
    },
    platforms: {
      macos_arm64: 'macOS (Apple Silicon)',
      macos_arm64_sub: 'Puce série M (arm64)',
      macos_x86_64: 'macOS (Intel)',
      macos_x86_64_sub: 'x86_64',
      win: 'Windows',
      win_sub: 'Windows 10 / 11 (64 bits)',
      linux: 'Linux',
      linux_sub: 'Ubuntu / Debian (x86_64)',
      android: 'PDA Android',
      ios: 'App Store iOS',
    },
    desktop: {
      badge: 'Poste de travail',
      title: 'Giggle Desktop',
      subtitle:
        'Client de bureau haute performance pour le diagnostic d’appareils, la réception, les expéditions et l’impression d’étiquettes sur macOS, Windows et Linux.',
      primaryInstaller: 'Installateur recommandé',
      portableZip: 'Archive portable / MAJ (ZIP)',
      downloadInstaller: 'Télécharger l’installateur',
      downloadZip: 'Télécharger le ZIP',
      versionLabel: 'Version',
      buildTimeLabel: 'Compilé le',
      sha256Label: 'SHA-256',
      copySha256: 'Copier le SHA-256',
      copied: 'Copié',
      macChipTip: 'Un doute sur la puce de votre Mac ? Cliquez sur le menu Pomme () → À propos de ce Mac.',
      linuxTip: 'Décompressez l’archive ZIP et lancez ./giggle/giggle. Installez libimobiledevice et usbmuxd pour les opérations USB.',
      unavailable: 'Paquet temporairement indisponible',
      manifestError: 'Impossible de charger le manifeste bureau.',
      retry: 'Réessayer',
      features: [
        'Diagnostic USB multi-appareils',
        'Réception, inventaire et impression thermique',
        'Mise à jour automatique avec vérification SHA-256',
      ],
    },
    android: {
      badge: 'Terminal d’entrepôt',
      title: 'Giggle PDA',
      subtitle:
        'Client natif Kotlin & Jetpack Compose conçu pour les PDA scanners de codes-barres et les opérations logistiques intensives.',
      requirement: 'Android 8.0+ (API 26)',
      downloadZip: 'Télécharger le ZIP',
      downloadApk: 'Télécharger l’APK',
      scanQr: 'Scanner sur PDA',
      scanHint: 'Scannez ce QR code avec votre PDA pour télécharger directement.',
      zipNote: 'Distribué sous forme d’archive ZIP signée contenant giggle.apk. Décompressez pour installer la première fois ; les mises à jour suivantes se font dans l’application.',
      wechatWarning: 'Le navigateur WeChat bloque les téléchargements. Ouvrez cette page dans le navigateur système.',
      manifestError: 'Impossible de charger le manifeste Android.',
      retry: 'Réessayer',
    },
    ios: {
      badge: 'Contrôle qualité mobile',
      title: 'Giggle Check',
      subtitle:
        'Application iOS dédiée au contrôle qualité : vérifications matérielles rapides, gradation et rapports standardisés.',
      requirement: 'iOS · App Store officiel',
      downloadOnAppStore: 'Télécharger sur l’App Store',
      storefrontLabel: 'Boutique',
      scanQr: 'Scanner sur iPhone / iPad',
      scanHint: 'Scannez le QR code avec l’appareil photo iOS pour ouvrir l’App Store.',
      cnNoticeTitle: 'Non disponible sur l’App Store Chine continentale',
      cnNoticeBody: 'Giggle Check est distribué hors Chine continentale. Veuillez utiliser un identifiant Apple d’une autre région (ex. États-Unis, France, Hong Kong).',
      desktopPairNote: 'En raison des restrictions iOS, l’application mobile ne peut pas lire l’IMEI ni le numéro de série. Utilisez-la avec Giggle Desktop pour récupérer ces informations.',
    },
    capabilities: {
      eyebrow: 'Écosystème connecté',
      title: 'Conçu pour chaque étape de vos opérations',
      subtitle: 'Collaboration fluide entre postes de bureau, terminaux PDA et contrôle qualité iOS.',
      items: [
        {
          tag: 'Bureau · macOS / Win / Linux',
          title: 'Poste de travail & Étiquetage',
          description: 'Réception, expédition, suivi des stocks et modèles d’étiquettes personnalisables dans un seul outil.',
        },
        {
          tag: 'Android · PDA d’entrepôt',
          title: 'Scan logistique haute vitesse',
          description: 'Optimisé pour les PDA durcis avec journaux locaux persistants et mises à jour vérifiées.',
        },
        {
          tag: 'iOS · App Store',
          title: 'Inspection qualité de précision',
          description: 'Application iOS dédiée aux équipes QA pour des contrôles cohérents et rapides.',
        },
      ],
    },
    guide: {
      eyebrow: 'Aide rapide',
      title: 'Q&A',
      subtitle: 'Questions fréquentes sur l’installation, la vérification et le diagnostic des appareils.',
      items: [
        {
          question: 'Pourquoi la santé de la batterie détectée diffère-t-elle des réglages iOS ou d’autres outils ?',
          answer: 'Giggle Desktop calcule la santé de la batterie à partir des données de diagnostic brutes de l’appareil en divisant la capacité de charge maximale actuelle par la capacité nominale d’origine : NominalChargeCapacity / DesignCapacity × 100 % (avec repli sur AppleRawMaxCapacity puis FullChargeCapacity si NominalChargeCapacity est indisponible). Les réglages iOS utilisant l’algorithme calibré d’Apple et chaque outil pouvant appliquer des champs ou règles d’arrondi différents, un léger écart est tout à fait normal.',
        },
        {
          question: 'Comment choisir entre macOS Apple Silicon et Intel ?',
          answer: 'Ouvrez le menu Pomme en haut à gauche puis « À propos de ce Mac ». Si une puce Apple série M apparaît, choisissez Apple Silicon (arm64) ; sinon, choisissez Intel (x86_64).',
        },
        {
          question: 'Comment installer Giggle PDA sur un nouvel appareil Android ?',
          answer: 'Scannez le QR code Android depuis le navigateur du PDA. Si un fichier .zip est téléchargé, décompressez-le puis ouvrez giggle.apk (autorisez les sources inconnues si demandé).',
        },
        {
          question: 'Pourquoi l’App Store indique-t-il que l’app n’est pas disponible dans ma région ?',
          answer: 'Giggle Check n’est pas publié sur l’App Store de Chine continentale. Utilisez un identifiant Apple enregistré dans une autre région (France, États-Unis, Japon, etc.).',
        },
        {
          question: 'Comment vérifier l’empreinte SHA-256 d’un fichier téléchargé ?',
          answer: 'Sur macOS/Linux, exécutez « shasum -a 256 <fichier> ». Sur Windows PowerShell, exécutez « Get-FileHash <fichier> -Algorithm SHA256 » et comparez le résultat.',
        },
      ],
    },
    footer: {
      tagline: 'Suite logicielle multiplateforme pour la gestion d’appareils et le contrôle qualité.',
      copyright: 'Tous droits réservés.',
    },
  },

  es: {
    meta: {
      pageTitle: 'Giggle — Descargas de software',
    },
    nav: {
      desktop: 'Escritorio',
      mobile: 'Móvil y PDA',
      capabilities: 'Suite',
      guide: 'Q&A',
      home: 'Inicio',
      toggleTheme: 'Cambiar tema',
      selectLanguage: 'Seleccionar idioma',
    },
    hero: {
      liveRelease: 'Última versión sincronizada',
      loadingRelease: 'Sincronizando manifiesto…',
      titleLine1: 'Una suite unificada para',
      titleHighlight: 'Escritorio, PDA de almacén y Control de calidad iOS',
      subtitle:
        'Descarga las versiones oficiales de Giggle para macOS, Windows, Linux, terminales PDA Android y dispositivos iOS, siempre sincronizadas con nuestras compilaciones verificadas.',
      recommendedFor: 'Detectado para tu dispositivo',
      downloadFor: 'Descargar para',
      openAppStore: 'Abrir en App Store',
      allPlatforms: 'Todas las plataformas',
      updatedAt: 'Actualizado',
      trustSigned: 'Firmado y Notarizado',
      trustSha256: 'Verificado con SHA-256',
      trustAutoUpdate: 'Actualización automática',
      showcasePrev: 'Función anterior',
      showcaseNext: 'Función siguiente',
      showcasePause: 'Pausar presentación',
      showcasePlay: 'Reproducir presentación',
      showcaseSlides: [
        {
          id: 'activate-reset',
          tab: 'Auto-activación y Reset',
          windowTitle: 'Giggle Workstation · Activate & Reset',
          caption:
            'Activación y restablecimiento por lotes al conectar: envío automático de Wi-Fi, instalación de app, plan QC y apagado tras activar.',
          alt: 'Ventana Activate & Reset de Giggle Desktop mostrando auto-activación, Wi-Fi, plan de inspección y un iPhone 13 conectado',
        },
        {
          id: 'label-printing',
          tab: 'Etiquetado automático',
          windowTitle: 'Giggle Workstation · Label Printing',
          caption:
            'Lectura USB en vivo integrada con impresión térmica automática, plantillas personalizadas, 203/300 DPI y flujo de borrado/apagado automático.',
          alt: 'Espacio de impresión de etiquetas de Giggle Desktop con lectura USB, opciones automáticas y vista previa del código de barras',
        },
        {
          id: 'activate-print-label',
          tab: 'Impresión al activar',
          windowTitle: 'Giggle Workstation · Print Label',
          caption:
            'Imprime etiquetas con códigos IMEI/S/N, modelo, color, región y salud de batería directamente desde el flujo de activación.',
          alt: 'Diálogo de impresión de etiquetas dentro de Activate & Reset con vista previa de códigos IMEI y serie',
        },
        {
          id: 'idevice-inspect',
          tab: 'Lectura USB y Reset rápido',
          windowTitle: 'Giggle Workstation · iDevice',
          caption:
            'Diagnóstico USB al instante — UDID, IMEI/IMEI2, serie, salud y ciclos de batería — con acciones rápidas de Activate y Reset.',
          alt: 'Vista iDevice de Giggle Desktop mostrando diagnóstico del iPhone 13 y botones de Activate y Reset',
        },
      ],
    },
    platforms: {
      macos_arm64: 'macOS (Apple Silicon)',
      macos_arm64_sub: 'Chip serie M (arm64)',
      macos_x86_64: 'macOS (Intel)',
      macos_x86_64_sub: 'x86_64',
      win: 'Windows',
      win_sub: 'Windows 10 / 11 (64 bits)',
      linux: 'Linux',
      linux_sub: 'Ubuntu / Debian (x86_64)',
      android: 'PDA Android',
      ios: 'App Store iOS',
    },
    desktop: {
      badge: 'Estación de escritorio',
      title: 'Giggle Desktop',
      subtitle:
        'Cliente de escritorio de alto rendimiento para inspección de dispositivos, recepción, salidas de almacén e impresión de etiquetas en macOS, Windows y Linux.',
      primaryInstaller: 'Instalador recomendado',
      portableZip: 'ZIP portátil / actualización',
      downloadInstaller: 'Descargar instalador',
      downloadZip: 'Descargar ZIP',
      versionLabel: 'Versión',
      buildTimeLabel: 'Compilado',
      sha256Label: 'SHA-256',
      copySha256: 'Copiar SHA-256',
      copied: 'Copiado',
      macChipTip: '¿No sabes qué chip tiene tu Mac? Abre el menú Apple () → Acerca de este Mac.',
      linuxTip: 'Descomprime el archivo ZIP y ejecuta ./giggle/giggle. Instala libimobiledevice y usbmuxd para flujos USB.',
      unavailable: 'Paquete no disponible actualmente',
      manifestError: 'No se pudo cargar el manifiesto de escritorio.',
      retry: 'Reintentar',
      features: [
        'Inspección y diagnóstico USB multidispositivo',
        'Recepción, inventario e impresión térmica de etiquetas',
        'Actualizador automático integrado con verificación SHA-256',
      ],
    },
    android: {
      badge: 'Terminal portátil de almacén',
      title: 'Giggle PDA',
      subtitle:
        'Cliente nativo en Kotlin y Jetpack Compose diseñado para escáneres PDA de almacén y operaciones logísticas de alto volumen.',
      requirement: 'Android 8.0+ (API 26)',
      downloadZip: 'Descargar ZIP oficial',
      downloadApk: 'Descargar APK',
      scanQr: 'Escanear en PDA',
      scanHint: 'Escanea con la cámara o el navegador de tu PDA para descargar al instante.',
      zipNote: 'Distribuido en formato ZIP firmado (incluye giggle.apk). Descomprime el archivo para la primera instalación; las futuras actualizaciones se gestionan dentro de la app.',
      wechatWarning: 'El navegador de WeChat bloquea descargas. Abre este enlace en el navegador del sistema.',
      manifestError: 'No se pudo cargar el manifiesto de Android.',
      retry: 'Reintentar',
    },
    ios: {
      badge: 'Control de calidad móvil',
      title: 'Giggle Check',
      subtitle:
        'Software dedicado en iOS para control de calidad: verificación rápida de hardware, clasificación y reportes estandarizados.',
      requirement: 'iOS · App Store oficial',
      downloadOnAppStore: 'Descargar en App Store',
      storefrontLabel: 'Tienda',
      scanQr: 'Escanear en iPhone / iPad',
      scanHint: 'Escanea el código QR con tu cámara iOS para abrir el App Store.',
      cnNoticeTitle: 'No disponible en App Store de China continental',
      cnNoticeBody: 'Giggle Check se distribuye fuera de China continental. Usa un Apple ID de otra región (como EE. UU., España o Hong Kong) para descargarlo.',
      desktopPairNote: 'Por restricciones de iOS, la app móvil no puede leer el IMEI ni el número de serie directamente. Úsala junto con Giggle Desktop para obtener esta información.',
    },
    capabilities: {
      eyebrow: 'Ecosistema conectado',
      title: 'Diseñado para cada etapa operativa',
      subtitle: 'Coordinación fluida entre estaciones de escritorio, PDA de almacén y control de calidad iOS.',
      items: [
        {
          tag: 'Escritorio · macOS / Win / Linux',
          title: 'Operaciones y etiquetado',
          description: 'Recepción, envíos, consultas de inventario e impresión de etiquetas personalizables.',
        },
        {
          tag: 'Android · PDA de almacén',
          title: 'Escaneo rápido en planta',
          description: 'Optimizado para PDA Android con registros locales y actualizaciones verificadas.',
        },
        {
          tag: 'iOS · App Store',
          title: 'Inspección de calidad precisa',
          description: 'Aplicación iOS especializada para equipos de QA con distribución oficial en App Store.',
        },
      ],
    },
    guide: {
      eyebrow: 'Ayuda rápida',
      title: 'Q&A',
      subtitle: 'Preguntas frecuentes sobre instalación, verificación y diagnóstico de dispositivos.',
      items: [
        {
          question: '¿Por qué la salud de la batería detectada difiere de los ajustes de iOS o de otras herramientas?',
          answer: 'Giggle Desktop calcula la salud de la batería a partir de los campos de diagnóstico del dispositivo dividiendo la capacidad máxima de carga actual entre la capacidad de diseño: NominalChargeCapacity / DesignCapacity × 100 % (usando AppleRawMaxCapacity o FullChargeCapacity como respaldo si NominalChargeCapacity no está disponible). Dado que los ajustes de iOS emplean el algoritmo calibrado de Apple y otras herramientas pueden usar campos o reglas de redondeo distintas, una pequeña diferencia es normal.',
        },
        {
          question: '¿Cómo saber si mi Mac usa Apple Silicon o Intel?',
          answer: 'Haz clic en el icono de Apple en la esquina superior izquierda → "Acerca de este Mac". Si indica un chip Apple serie M, descarga Apple Silicon (arm64); si indica Intel, descarga Intel (x86_64).',
        },
        {
          question: '¿Cómo instalo Giggle PDA en un nuevo dispositivo Android?',
          answer: 'Escanea el código QR de Android desde el navegador del PDA. Si se descarga un .zip, descomprímelo en el gestor de archivos y pulsa giggle.apk para instalarlo (habilita "Instalar apps desconocidas" si se solicita).',
        },
        {
          question: '¿Por qué App Store muestra "No disponible en tu país o región"?',
          answer: 'Giggle Check no está publicado en la tienda de China continental. Cambia a un Apple ID registrado en otra región (como España, EE. UU., Japón o Europa) para descargarlo.',
        },
        {
          question: '¿Cómo verifico la suma SHA-256 de un archivo descargado?',
          answer: 'En macOS o Linux ejecuta "shasum -a 256 <archivo>". En Windows PowerShell ejecuta "Get-FileHash <archivo> -Algorithm SHA256" y compáralo con el hash mostrado en esta página.',
        },
      ],
    },
    footer: {
      tagline: 'Suite multiplataforma para gestión inteligente de dispositivos y control de calidad.',
      copyright: 'Todos los derechos reservados.',
    },
  },

  it: {
    meta: {
      pageTitle: 'Giggle — Download software',
    },
    nav: {
      desktop: 'Desktop',
      mobile: 'Mobile e PDA',
      capabilities: 'Suite',
      guide: 'Q&A',
      home: 'Home',
      toggleTheme: 'Cambia tema',
      selectLanguage: 'Seleziona lingua',
    },
    hero: {
      liveRelease: 'Ultima release sincronizzata',
      loadingRelease: 'Caricamento manifest…',
      titleLine1: 'Una suite unificata per',
      titleHighlight: 'Desktop, PDA di magazzino e Controllo qualità iOS',
      subtitle:
        'Scarica le build ufficiali di Giggle per macOS, Windows, Linux, palmari PDA Android e dispositivi iOS — sempre allineate alle nostre ultime versioni verificate.',
      recommendedFor: 'Rilevato per il tuo dispositivo',
      downloadFor: 'Scarica per',
      openAppStore: 'Apri su App Store',
      allPlatforms: 'Tutte le piattaforme',
      updatedAt: 'Aggiornato',
      trustSigned: 'Firmato e Notarizzato',
      trustSha256: 'Verificato SHA-256',
      trustAutoUpdate: 'Aggiornamento automatico',
      showcasePrev: 'Funzione precedente',
      showcaseNext: 'Funzione successiva',
      showcasePause: 'Metti in pausa',
      showcasePlay: 'Avvia scorrimento',
      showcaseSlides: [
        {
          id: 'activate-reset',
          tab: 'Attivazione & Reset auto',
          windowTitle: 'Giggle Workstation · Activate & Reset',
          caption:
            'Attivazione e reset in blocco al collegamento USB con invio Wi-Fi automatico, installazione app, piano QC e spegnimento automatico.',
          alt: 'Finestra Activate & Reset di Giggle Desktop con attivazione automatica, Wi-Fi, piano QC e iPhone 13 connesso',
        },
        {
          id: 'label-printing',
          tab: 'Stampa etichette auto',
          windowTitle: 'Giggle Workstation · Label Printing',
          caption:
            'Lettura USB in tempo reale abbinata alla stampa termica automatica, modelli personalizzati, 203/300 DPI e flussi di cancellazione/spegnimento.',
          alt: 'Area stampa etichette di Giggle Desktop con lettura USB, opzioni automatiche e anteprima del codice a barre',
        },
        {
          id: 'activate-print-label',
          tab: 'Stampa in attivazione',
          windowTitle: 'Giggle Workstation · Print Label',
          caption:
            'Stampa etichette con barcode IMEI/S/N, modello, colore, variante e salute batteria direttamente dalla finestra di attivazione.',
          alt: 'Finestra di stampa etichetta in Activate & Reset con anteprima barcode IMEI e numero di serie',
        },
        {
          id: 'idevice-inspect',
          tab: 'Lettura USB & Reset rapido',
          windowTitle: 'Giggle Workstation · iDevice',
          caption:
            'Diagnostica USB istantanea — UDID, IMEI/IMEI2, seriale, salute e cicli batteria — con pulsanti rapidi Activate e Reset.',
          alt: 'Schermata iDevice di Giggle Desktop con diagnostica iPhone 13 e pulsanti Activate e Reset',
        },
      ],
    },
    platforms: {
      macos_arm64: 'macOS (Apple Silicon)',
      macos_arm64_sub: 'Chip serie M (arm64)',
      macos_x86_64: 'macOS (Intel)',
      macos_x86_64_sub: 'x86_64',
      win: 'Windows',
      win_sub: 'Windows 10 / 11 (64 bit)',
      linux: 'Linux',
      linux_sub: 'Ubuntu / Debian (x86_64)',
      android: 'PDA Android',
      ios: 'App Store iOS',
    },
    desktop: {
      badge: 'Workstation desktop',
      title: 'Giggle Desktop',
      subtitle:
        'Client desktop ad alte prestazioni per diagnostica dispositivi, ricevimento merci, spedizioni e stampa etichette su macOS, Windows e Linux.',
      primaryInstaller: 'Installer consigliato',
      portableZip: 'Archivio portatile / aggiornamento (ZIP)',
      downloadInstaller: 'Scarica installer',
      downloadZip: 'Scarica ZIP',
      versionLabel: 'Versione',
      buildTimeLabel: 'Build del',
      sha256Label: 'SHA-256',
      copySha256: 'Copia SHA-256',
      copied: 'Copiato',
      macChipTip: 'Non sai quale chip monta il tuo Mac? Apri il menu Apple () → Informazioni su questo Mac.',
      linuxTip: 'Estrai l’archivio ZIP ed esegui ./giggle/giggle. Assicurati di avere libimobiledevice e usbmuxd installati per le funzioni USB.',
      unavailable: 'Pacchetto al momento non disponibile',
      manifestError: 'Impossibile caricare il manifest desktop.',
      retry: 'Riprova',
      features: [
        'Diagnostica e ispezione USB multi-dispositivo',
        'Ricevimento, inventario e stampa etichette termiche',
        'Aggiornamento automatico integrato con verifica SHA-256',
      ],
    },
    android: {
      badge: 'Palmare di magazzino',
      title: 'Giggle PDA',
      subtitle:
        'Client nativo in Kotlin e Jetpack Compose progettato per PDA scanner e operazioni logistiche ad alta frequenza.',
      requirement: 'Android 8.0+ (API 26)',
      downloadZip: 'Scarica ZIP ufficiale',
      downloadApk: 'Scarica APK',
      scanQr: 'Scansiona su PDA',
      scanHint: 'Inquadra il codice QR dal PDA per avviare subito il download.',
      zipNote: 'Distribuito come archivio ZIP firmato contenente giggle.apk. Estrai il file per la prima installazione; gli aggiornamenti successivi avvengono direttamente nell’app.',
      wechatWarning: 'Il browser integrato di WeChat blocca i download. Apri questa pagina nel browser di sistema.',
      manifestError: 'Impossibile caricare il manifest Android.',
      retry: 'Riprova',
    },
    ios: {
      badge: 'Controllo qualità mobile',
      title: 'Giggle Check',
      subtitle:
        'App iOS dedicata al controllo qualità per verifiche hardware rapide, classificazione e reportistica QA standardizzata.',
      requirement: 'iOS · App Store ufficiale',
      downloadOnAppStore: 'Scarica su App Store',
      storefrontLabel: 'Store',
      scanQr: 'Scansiona su iPhone / iPad',
      scanHint: 'Inquadra il QR code con la fotocamera iOS per aprire App Store.',
      cnNoticeTitle: 'Non disponibile su App Store Cina continentale',
      cnNoticeBody: 'Giggle Check è pubblicato al di fuori della Cina continentale. Usa un Apple ID di un’altra area (es. Italia, USA, Hong Kong) per il download.',
      desktopPairNote: 'Per restrizioni di iOS, l’app mobile non può leggere direttamente IMEI o numero di serie. Usala insieme a Giggle Desktop per rilevare queste informazioni.',
    },
    capabilities: {
      eyebrow: 'Ecosistema connesso',
      title: 'Progettato per ogni fase operativa',
      subtitle: 'Integrazione fluida tra postazioni desktop, palmari PDA e controllo qualità iOS.',
      items: [
        {
          tag: 'Desktop · macOS / Win / Linux',
          title: 'Workstation e stampa etichette',
          description: 'Gestione ricevimento, spedizioni, giacenze e modelli di etichette personalizzabili.',
        },
        {
          tag: 'Android · PDA di magazzino',
          title: 'Scansione rapida sul campo',
          description: 'Ottimizzato per PDA Android industriali con log locali persistenti e aggiornamenti sicuri.',
        },
        {
          tag: 'iOS · App Store',
          title: 'Controllo qualità di precisione',
          description: 'App iOS dedicata ai team QA con distribuzione immediata tramite App Store.',
        },
      ],
    },
    guide: {
      eyebrow: 'Guida rapida',
      title: 'Q&A',
      subtitle: 'Domande frequenti su installazione, verifica e diagnostica dei dispositivi.',
      items: [
        {
          question: 'Perché lo stato della batteria rilevato differisce dalle Impostazioni iOS o da altri strumenti?',
          answer: 'Giggle Desktop calcola lo stato della batteria dai dati diagnostici grezzi del dispositivo usando il rapporto tra la capacità massima di carica attuale e la capacità di progetto: NominalChargeCapacity / DesignCapacity × 100% (con fallback su AppleRawMaxCapacity o FullChargeCapacity se NominalChargeCapacity non è disponibile). Poiché le Impostazioni iOS utilizzano l’algoritmo calibrato di Apple e strumenti diversi possono usare campi o arrotondamenti differenti, una leggera differenza è normale.',
        },
        {
          question: 'Come scegliere tra macOS Apple Silicon e Intel?',
          answer: 'Fai clic sull’icona Apple in alto a sinistra e apri "Informazioni su questo Mac". Se vedi un chip Apple serie M, scarica Apple Silicon (arm64); se vedi Intel, scarica Intel (x86_64).',
        },
        {
          question: 'Come installare Giggle PDA su un nuovo dispositivo Android?',
          answer: 'Scansiona il QR code Android dal browser del PDA. Se viene scaricato un file .zip, estrailo dal file manager e tocca giggle.apk per installarlo (consenti origini sconosciute se richiesto).',
        },
        {
          question: 'Perché App Store mostra "App non disponibile nel tuo Paese o nella tua area"?',
          answer: 'Giggle Check non è pubblicato sull’App Store della Cina continentale. Accedi con un Apple ID registrato in un altro Paese (es. Italia, USA, Giappone o Hong Kong).',
        },
        {
          question: 'Come verificare il checksum SHA-256 di un file scaricato?',
          answer: 'Su macOS o Linux esegui "shasum -a 256 <file>" nel Terminale. Su Windows PowerShell esegui "Get-FileHash <file> -Algorithm SHA256" e confronta il risultato con questa pagina.',
        },
      ],
    },
    footer: {
      tagline: 'Suite multipiattaforma per la gestione operativa dei dispositivi e il controllo qualità.',
      copyright: 'Tutti i diritti riservati.',
    },
  },
}
