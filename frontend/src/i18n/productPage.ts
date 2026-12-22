import type { Locale } from './types'
import type { ManualTabKey } from './manual'

export interface ManualQuickJump {
  label: string
  tab: ManualTabKey
  chapterId: string
}

export interface ProductPageCopy {
  pageTitle: string
  nav: {
    desktopTools: string
    mobileCheck: string
    warehousePda: string
    downloads: string
    manual: string
    menuOpen: string
    menuClose: string
  }
  hero: {
    title: string
    subtitle: string
    downloadDesktop: string
    viewMobileCheck: string
    otherPlatforms: string
    recommendedPrefix: string
    windowTitle: string
    flowLabel: string
    excelTitle: string
    excelSubtitle: string
    excelCols: {
      batch: string
      model: string
      storage: string
      battery: string
      status: string
    }
    statusActivated: string
    demoDataNote: string
  }
  desktopTools: {
    eyebrow: string
    title: string
    subtitle: string
    batchActivate: {
      badge: string
      title: string
      description: string
      resultLabel: string
      resultDetail: string
      manualCta: string
      filePill: string
      pathHint: string
    }
    usbReadout: {
      badge: string
      title: string
      description: string
      fields: [string, string, string, string, string, string]
      manualCta: string
    }
    labelPrinting: {
      badge: string
      title: string
      description: string
      splitNote: string
      previewTitle: string
      physicalTitle: string
      demoLabelNote: string
      manualCta: string
    }
  }
  giggleCheck: {
    eyebrow: string
    title: string
    subtitle: string
    steps: [
      { step: string; title: string; description: string; alt: string },
      { step: string; title: string; description: string; alt: string },
      { step: string; title: string; description: string; alt: string },
    ]
    appStoreCta: string
    manualCta: string
    regionNotice: string
    storefrontNote: string
  }
  gigglePda: {
    eyebrow: string
    title: string
    subtitle: string
    flowSteps: [
      { step: string; title: string; detail: string; screenTitle: string; screenBadge: string },
      { step: string; title: string; detail: string; screenTitle: string; screenBadge: string },
      { step: string; title: string; detail: string; screenTitle: string; screenBadge: string },
      { step: string; title: string; detail: string; screenTitle: string; screenBadge: string },
    ]
    mockLabels: {
      targetBin: string
      binValue: string
      scannedCount: string
      confirmBtn: string
      successTitle: string
      successMeta: string
      demoBadge: string
    }
    moreTitle: string
    moreItems: [
      { title: string; description: string },
      { title: string; description: string },
      { title: string; description: string },
    ]
    requirementsTitle: string
    requirementsBody: string
    downloadCta: string
    manualCta: string
  }
  downloads: {
    eyebrow: string
    title: string
    subtitle: string
    desktopHeading: string
    mobileHeading: string
    pdaRequirementNote: string
  }
  manualQuickJumpsTitle: string
  manualQuickJumps: ManualQuickJump[]
}

export const productPageCopy: Record<Locale, ProductPageCopy> = {
  'zh-CN': {
    pageTitle: 'Giggle — 批量激活 iPhone、自动生成 Excel 与质检工具',
    nav: {
      desktopTools: '桌面工具',
      mobileCheck: '手机质检',
      warehousePda: '仓储 PDA',
      downloads: '下载',
      manual: '操作手册',
      menuOpen: '打开导航菜单',
      menuClose: '关闭导航菜单',
    },
    hero: {
      title: '批量激活 iPhone，自动生成 Excel。',
      subtitle: '用 Giggle 读取设备信息、批量打印标签，也可以在 iPhone 上完成质检并生成报告。',
      downloadDesktop: '下载桌面工具',
      viewMobileCheck: '查看手机质检',
      otherPlatforms: '选择其他平台',
      recommendedPrefix: '当前设备推荐',
      windowTitle: 'Giggle 桌面工具 · 批量激活',
      flowLabel: '自动归档为 Excel',
      excelTitle: '2026-12-10.xlsx',
      excelSubtitle: '按日期与批次自动写入 · 工作表 Records',
      excelCols: {
        batch: '批次',
        model: '型号',
        storage: '容量',
        battery: '电池健康',
        status: '激活状态',
      },
      statusActivated: '已激活',
      demoDataNote: '演示数据',
    },
    desktopTools: {
      eyebrow: '桌面工具',
      title: '插线读机，按批次处理。',
      subtitle: '免登录即可开展日常作业，覆盖批量激活归档、USB 读机核对与标签打印。',
      batchActivate: {
        badge: '01 · 批量激活与 Excel 归档',
        title: '批量激活，自动生成按批次归档的 Excel',
        description:
          '接入多台设备，填写批次号并开启自动激活。每台设备的机型、容量、IMEI、电池健康与激活状态都会按日期和批次自动写入本地 .xlsx 文件。',
        resultLabel: '自动产出',
        resultDetail: '激活状态实时可见，本地自动生成 YYYY-MM-DD-批次号.xlsx，无需人工逐台抄录。',
        manualCta: '查看归档目录与样例',
        filePill: '2026-12-10.xlsx',
        pathHint: 'auto_activate/ 按日期与批次自动分表',
      },
      usbReadout: {
        badge: '02 · USB 读机',
        title: '插线信任后，常用设备字段一目了然',
        description:
          '连接设备并按系统提示点击信任，即可读取机型、容量、颜色、IMEI、序列号及电池健康与循环次数，方便收货核对与复检。',
        fields: ['机型', '容量', '颜色', 'IMEI', '序列号', '电池健康与循环'],
        manualCta: '查看 USB 读机手册',
      },
      labelPrinting: {
        badge: '03 · 标签打印',
        title: '直读出标，或导入 Excel 批量打印',
        description:
          '既可以直接用 USB 读机信息预览并打印单张标签，也可以导入符合模板要求的 Excel 文件批量打印标签。',
        splitNote: '自动激活归档与 Excel 批量打标各自独立；打印机配置与模板编辑见操作手册。',
        previewTitle: '桌面端标签预览',
        physicalTitle: '实物热敏标签样例',
        demoLabelNote: '50×30mm',
        manualCta: '查看打印机配置与打标手册',
      },
    },
    giggleCheck: {
      eyebrow: 'Giggle Check 手机质检',
      title: '在 iPhone 上完成检测、定级和报告。',
      subtitle: '装在待测 iPhone 上逐项完成功能检测与外观定级，整机结果自动汇总为清晰报告。',
      steps: [
        {
          step: '01 · 进度概览',
          title: '一屏掌控 43 项检测进度',
          description: '打开即见机型、容量、进度条与全部待测/已测清单，支持一键续测、单点重测与自动推进。',
          alt: 'Giggle Check 质检进度主页概览真机界面',
        },
        {
          step: '02 · 逐项检测举例',
          title: '引导式完成触控、影像与外观检测',
          description: '以触屏轨迹、屏幕坏点、四摄画质、音频麦克风及外观核查为例，每一步都有清晰的通过与异常判定引导。',
          alt: 'Giggle Check 触控轨迹检测真机界面',
        },
        {
          step: '03 · 质检报告',
          title: '一屏查看整机结果与定级汇总',
          description: '完成后自动生成结构化质检报告，集中呈现通过、异常与跳过明细及最终成色，支持离线缓存与自动上传。',
          alt: 'Giggle Check 质检汇总报告真机界面',
        },
      ],
      appStoreCta: '前往 App Store',
      manualCta: '查看质检手册',
      regionNotice: '当前需使用非中国大陆地区 Apple ID 前往对应 App Store 下载。',
      storefrontNote: '适用地区 Storefront',
    },
    gigglePda: {
      eyebrow: 'Giggle PDA 仓储作业',
      title: '库内移动，全程在 PDA 上操作。',
      subtitle: '用一次完整的现场移库作业展示 Giggle 的仓储能力：扫码推进、即时核对、结果闭环。',
      flowSteps: [
        {
          step: '步骤 01',
          title: '选择目标库位',
          detail: '扫描或选择本次移入的目标库位编码。',
          screenTitle: '库位移动',
          screenBadge: '目标库位',
        },
        {
          step: '步骤 02',
          title: '连续扫描 IMEI',
          detail: '按硬件扫码键连续录入待移动设备，实时去重计数。',
          screenTitle: '扫描列表',
          screenBadge: '已扫 2 台',
        },
        {
          step: '步骤 03',
          title: '确认提交',
          detail: '核对目标库位与设备数量后一键提交移库请求。',
          screenTitle: '提交确认',
          screenBadge: '待提交',
        },
        {
          step: '步骤 04',
          title: '查看移库结果',
          detail: '当场反馈每台设备的库位更新结果，异常即时标出。',
          screenTitle: '移库完成',
          screenBadge: '2/2 成功',
        },
      ],
      mockLabels: {
        targetBin: '目标库位',
        binValue: 'A-03-02',
        scannedCount: '已扫设备',
        confirmBtn: '确认提交移库',
        successTitle: '库内移动已完成',
        successMeta: '2 台设备已更新至 A-03-02',
        demoBadge: '演示流程',
      },
      moreTitle: '现场还可快速完成',
      moreItems: [
        {
          title: '扫码查设备',
          description: '扫 IMEI 或序列号即时查看当前库位、成色与入库记录。',
        },
        {
          title: '仓库质检录入',
          description: '在库内直接核对与补充设备质检状态，减少桌面来回切换。',
        },
        {
          title: '补打 IMEI 标签',
          description: '标签破损或换贴时，现场扫码即可发起补打。',
        },
      ],
      requirementsTitle: '使用说明与环境要求',
      requirementsBody:
        'Giggle PDA 需配合团队业务账号与配套仓储服务使用，推荐运行 Android 8.0 及以上、配备硬件扫码头的工业手持终端（PDA）。',
      downloadCta: '前往下载 PDA 安装包',
      manualCta: '查看库位移动手册',
    },
    downloads: {
      eyebrow: '软件下载',
      title: '选择你的平台并开始使用',
      subtitle: '版本号、系统要求、二维码、SHA-256 校验与安装说明集中在此。',
      desktopHeading: 'Giggle 桌面工具',
      mobileHeading: '移动端与仓储 PDA',
      pdaRequirementNote: '需配套业务账号、仓储服务与 Android 工业扫码 PDA 设备。',
    },
    manualQuickJumpsTitle: '按任务直达手册章节',
    manualQuickJumps: [
      { label: '批量激活与 Excel 归档', tab: 'desktop', chapterId: 'desktop-activate' },
      { label: 'USB 读机', tab: 'desktop', chapterId: 'desktop-idevice' },
      { label: '批量打印标签', tab: 'desktop', chapterId: 'desktop-print' },
      { label: '开始手机质检', tab: 'ios', chapterId: 'ios-flow' },
      { label: '库位移动', tab: 'pda', chapterId: 'pda-modules' },
    ],
  },

  'zh-TW': {
    pageTitle: 'Giggle — 批次啟用 iPhone、自動產生 Excel 與質檢工具',
    nav: {
      desktopTools: '桌面工具',
      mobileCheck: '手機質檢',
      warehousePda: '倉儲 PDA',
      downloads: '下載',
      manual: '操作手冊',
      menuOpen: '開啟導覽選單',
      menuClose: '關閉導覽選單',
    },
    hero: {
      title: '批次啟用 iPhone，自動產生 Excel。',
      subtitle: '用 Giggle 讀取裝置資訊、批次列印標籤，也能在 iPhone 上完成質檢並產生報告。',
      downloadDesktop: '下載桌面工具',
      viewMobileCheck: '查看手機質檢',
      otherPlatforms: '選擇其他平台',
      recommendedPrefix: '目前裝置推薦',
      windowTitle: 'Giggle 桌面工具 · 批次啟用',
      flowLabel: '自動歸檔為 Excel',
      excelTitle: '2026-12-10.xlsx',
      excelSubtitle: '依日期與批次自動寫入 · 工作表 Records',
      excelCols: {
        batch: '批次',
        model: '型號',
        storage: '容量',
        battery: '電池健康',
        status: '啟用狀態',
      },
      statusActivated: '已啟用',
      demoDataNote: '示範資料',
    },
    desktopTools: {
      eyebrow: '桌面工具',
      title: '插線讀機，依批次處理。',
      subtitle: '免登入即可展開日常作業，涵蓋批次啟用歸檔、USB 讀機核對與標籤列印。',
      batchActivate: {
        badge: '01 · 批次啟用與 Excel 歸檔',
        title: '批次啟用，自動產生依批次歸檔的 Excel',
        description:
          '接入多台裝置，填寫批次號並開啟自動啟用。每台裝置的機型、容量、IMEI、電池健康與啟用狀態會依日期與批次自動寫入本機 .xlsx 檔案。',
        resultLabel: '自動產出',
        resultDetail: '啟用狀態即時可見，本機自動產生 YYYY-MM-DD-批次號.xlsx，免去人工抄錄。',
        manualCta: '查看歸檔目錄與範例',
        filePill: '2026-12-10.xlsx',
        pathHint: 'auto_activate/ 依日期與批次自動分檔',
      },
      usbReadout: {
        badge: '02 · USB 讀機',
        title: '插線信任後，常用裝置欄位一目了然',
        description:
          '連接裝置並依系統提示點擊信任，即可檢視機型、容量、顏色、IMEI、序號以及電池健康與循環次數。',
        fields: ['機型', '容量', '顏色', 'IMEI', '序號', '電池健康與循環'],
        manualCta: '查看 USB 讀機手冊',
      },
      labelPrinting: {
        badge: '03 · 標籤列印',
        title: '直讀列印標籤，或匯入 Excel 批次列印',
        description:
          '可直接用 USB 讀機資訊預覽並列印單張標籤，也能匯入符合範本規格的 Excel 檔案批次列印標籤。',
        splitNote: '自動啟用歸檔與 Excel 批次列印標籤各自獨立；印表機設定與範本編輯請見操作手冊。',
        previewTitle: '桌面端標籤預覽',
        physicalTitle: '實體熱感應標籤範例',
        demoLabelNote: '50×30mm',
        manualCta: '查看印表機設定與列印手冊',
      },
    },
    giggleCheck: {
      eyebrow: 'Giggle Check 手機質檢',
      title: '在 iPhone 上完成檢測、分級和報告。',
      subtitle: '在待測 iPhone 上逐項完成功能檢測與外觀分級，整機結果自動彙整為清晰報告。',
      steps: [
        {
          step: '01 · 功能檢測',
          title: '逐項驗證螢幕、觸控與相機',
          description: '涵蓋螢幕顯示、觸控軌跡、相機、音訊與感測器等檢測項目，依引導逐步完成。',
          alt: 'Giggle Check 觸控軌跡檢測實機畫面',
        },
        {
          step: '02 · 外觀分級',
          title: '記錄外觀問題並選定成色等級',
          description: '依螢幕、邊框、鏡頭與電池等面向勾選異常，並從允許的成色標準中選定最終等級。',
          alt: 'Giggle Check 外觀成色分級實機畫面',
        },
        {
          step: '03 · 質檢報告',
          title: '一屏檢視整機結果與分級彙總',
          description: '完成後自動產生結構化質檢報告，集中呈現通過、異常與略過明細及最終成色。',
          alt: 'Giggle Check 質檢彙總報告實機畫面',
        },
      ],
      appStoreCta: '前往 App Store',
      manualCta: '查看質檢手冊',
      regionNotice: '需使用非中國大陸地區 Apple ID 前往對應 App Store 下載。',
      storefrontNote: '適用地區 Storefront',
    },
    gigglePda: {
      eyebrow: 'Giggle PDA 倉儲作業',
      title: '庫內移動，全程在 PDA 上操作。',
      subtitle: '以一次完整的現場移庫流程展現 Giggle 的倉儲能力：掃碼推進、即時核對、結果閉環。',
      flowSteps: [
        {
          step: '步驟 01',
          title: '選擇目標庫位',
          detail: '掃描或選擇本次移入的目標庫位編碼。',
          screenTitle: '庫位移動',
          screenBadge: '目標庫位',
        },
        {
          step: '步驟 02',
          title: '連續掃描 IMEI',
          detail: '按硬體掃碼鍵連續錄入待移裝置，即時去重計數。',
          screenTitle: '掃描清單',
          screenBadge: '已掃 2 台',
        },
        {
          step: '步驟 03',
          title: '確認提交',
          detail: '核對目標庫位與裝置數量後一鍵提交移庫請求。',
          screenTitle: '提交確認',
          screenBadge: '待提交',
        },
        {
          step: '步驟 04',
          title: '查看移庫結果',
          detail: '現場回饋每台裝置的庫位更新狀態，異常即時標示。',
          screenTitle: '移庫完成',
          screenBadge: '2/2 成功',
        },
      ],
      mockLabels: {
        targetBin: '目標庫位',
        binValue: 'A-03-02',
        scannedCount: '已掃裝置',
        confirmBtn: '確認提交移庫',
        successTitle: '庫內移動已完成',
        successMeta: '2 台裝置已更新至 A-03-02',
        demoBadge: '示範流程',
      },
      moreTitle: '現場還可快速完成',
      moreItems: [
        {
          title: '掃碼查裝置',
          description: '掃 IMEI 或序號即時查看目前庫位、成色與入庫紀錄。',
        },
        {
          title: '倉庫質檢錄入',
          description: '在庫內直接核對與補充裝置質檢狀態，減少來回切換。',
        },
        {
          title: '補印 IMEI 標籤',
          description: '標籤破損或換貼時，現場掃碼即可發起補印。',
        },
      ],
      requirementsTitle: '使用說明與環境需求',
      requirementsBody:
        'Giggle PDA 需搭配團隊業務帳號與配套倉儲服務使用，建議執行 Android 8.0 以上並配備硬體掃碼頭的工業手持終端（PDA）。',
      downloadCta: '前往下載 PDA 安裝包',
      manualCta: '查看庫位移動手冊',
    },
    downloads: {
      eyebrow: '軟體下載',
      title: '選擇你的平台並開始使用',
      subtitle: '版本號、系統需求、QR Code、SHA-256 校驗與安裝說明集中於此。',
      desktopHeading: 'Giggle 桌面工具',
      mobileHeading: '行動端與倉儲 PDA',
      pdaRequirementNote: '需搭配業務帳號、倉儲服務與 Android 工業掃碼 PDA 裝置。',
    },
    manualQuickJumpsTitle: '依任務直達手冊章節',
    manualQuickJumps: [
      { label: '批次啟用與 Excel 歸檔', tab: 'desktop', chapterId: 'desktop-activate' },
      { label: 'USB 讀機', tab: 'desktop', chapterId: 'desktop-idevice' },
      { label: '批次列印標籤', tab: 'desktop', chapterId: 'desktop-print' },
      { label: '開始手機質檢', tab: 'ios', chapterId: 'ios-flow' },
      { label: '庫位移動', tab: 'pda', chapterId: 'pda-modules' },
    ],
  },

  en: {
    pageTitle: 'Giggle — Bulk iPhone Activation, Automated Excel Archiving & Inspection',
    nav: {
      desktopTools: 'Desktop Tools',
      mobileCheck: 'iOS Inspection',
      warehousePda: 'Warehouse PDA',
      downloads: 'Downloads',
      manual: 'Manual',
      menuOpen: 'Open navigation menu',
      menuClose: 'Close navigation menu',
    },
    hero: {
      title: 'Activate iPhones in bulk. Export Excel records automatically.',
      subtitle:
        'Read hardware specs over USB, print thermal labels in bulk, and run complete iPhone inspections with structured reports.',
      downloadDesktop: 'Download Desktop Tools',
      viewMobileCheck: 'Explore iOS Inspection',
      otherPlatforms: 'Choose another platform',
      recommendedPrefix: 'Recommended for your device',
      windowTitle: 'Giggle Desktop · Bulk Activation',
      flowLabel: 'Auto-archived to Excel',
      excelTitle: '2026-12-10.xlsx',
      excelSubtitle: 'Auto-saved by date & batch · Sheet: Records',
      excelCols: {
        batch: 'Batch',
        model: 'Model',
        storage: 'Storage',
        battery: 'Battery',
        status: 'Status',
      },
      statusActivated: 'Activated',
      demoDataNote: 'Demo data',
    },
    desktopTools: {
      eyebrow: 'Desktop Tools',
      title: 'Plug in, read hardware specs, and process at scale.',
      subtitle:
        'Start right away without signing in — built for bulk activation archiving, USB diagnostics, and automated thermal label printing.',
      batchActivate: {
        badge: '01 · Bulk Activation & Excel Archiving',
        title: 'Activate in bulk and archive to Excel automatically',
        description:
          'Connect multiple iPhones, enter a batch number, and enable Auto-activate. Every device record is written automatically into a date- and batch-organized local .xlsx file.',
        resultLabel: 'Automatic Output',
        resultDetail:
          'Live activation status paired with YYYY-MM-DD-BATCH.xlsx on disk — zero manual spreadsheet entry.',
        manualCta: 'View archive folders & sample',
        filePill: '2026-12-10.xlsx',
        pathHint: 'Saved automatically under auto_activate/',
      },
      usbReadout: {
        badge: '02 · USB Device Readout',
        title: 'Connect, tap Trust, and verify key specs instantly',
        description:
          'Read model, storage capacity, color, IMEI, serial number, and battery health & cycle count directly over USB for fast intake and verification.',
        fields: ['Model', 'Storage', 'Color', 'IMEI', 'Serial Number', 'Battery Health & Cycles'],
        manualCta: 'Read USB Readout manual',
      },
      labelPrinting: {
        badge: '03 · Label Printing',
        title: 'Print from live USB readout or bulk-import from Excel',
        description:
          'Preview and print thermal labels directly from a connected device, or import a template-compatible Excel spreadsheet to print labels in bulk.',
        splitNote:
          'Auto-activation Excel archiving and Excel bulk label printing work independently. See the manual for printer setup and template editing.',
        previewTitle: 'Desktop Label Preview',
        physicalTitle: 'Printed Thermal Label Sample',
        demoLabelNote: '50×30mm',
        manualCta: 'Printer setup & printing manual',
      },
    },
    giggleCheck: {
      eyebrow: 'Giggle Check · iOS Inspection',
      title: 'Inspect, grade, and generate reports right on the iPhone.',
      subtitle:
        'Run guided hardware checks and cosmetic grading on the iPhone itself, producing a clear report for every device.',
      steps: [
        {
          step: '01 · Progress Overview',
          title: 'Track all 43 checks at a glance',
          description:
            'See model, storage, progress bar, and every pending or completed check in one list with one-tap resume and retest.',
          alt: 'Giggle Check inspection progress home screen on iPhone',
        },
        {
          step: '02 · Guided Diagnostics',
          title: 'Step-by-step hardware & cosmetic checks',
          description:
            'Walk through interactive tests like touchscreen trace, LCD, quad cameras, audio/mics, and visual grading with clear prompts.',
          alt: 'Giggle Check touchscreen diagnostic screen on iPhone',
        },
        {
          step: '03 · Inspection Report',
          title: 'Review pass/fail results and final grade',
          description:
            'Get a structured device summary showing passed, failed, and skipped items alongside the assigned grade.',
          alt: 'Giggle Check inspection summary report on iPhone',
        },
      ],
      appStoreCta: 'Open on App Store',
      manualCta: 'Read Inspection Manual',
      regionNotice: 'Requires a non-Mainland China Apple ID to download from the App Store.',
      storefrontNote: 'App Store region',
    },
    gigglePda: {
      eyebrow: 'Giggle PDA · Warehouse Operations',
      title: 'End-to-end warehouse transfers, right on your PDA.',
      subtitle:
        'Follow a real floor transfer from target bin selection to final confirmation — engineered for barcode handhelds.',
      flowSteps: [
        {
          step: 'Step 01',
          title: 'Select Target Bin',
          detail: 'Scan or pick the destination warehouse bin code.',
          screenTitle: 'Stock Transfer',
          screenBadge: 'Target Bin',
        },
        {
          step: 'Step 02',
          title: 'Scan IMEIs Continuously',
          detail: 'Trigger the hardware scanner to queue devices with instant deduplication.',
          screenTitle: 'Scan List',
          screenBadge: '2 Scanned',
        },
        {
          step: 'Step 03',
          title: 'Confirm & Submit',
          detail: 'Verify destination bin and device count, then submit in one tap.',
          screenTitle: 'Confirm Transfer',
          screenBadge: 'Ready',
        },
        {
          step: 'Step 04',
          title: 'Review Transfer Result',
          detail: 'See immediate confirmation for each updated device bin on screen.',
          screenTitle: 'Transfer Complete',
          screenBadge: '2/2 Done',
        },
      ],
      mockLabels: {
        targetBin: 'Target Bin',
        binValue: 'A-03-02',
        scannedCount: 'Scanned Devices',
        confirmBtn: 'Confirm Transfer',
        successTitle: 'Transfer Completed',
        successMeta: '2 devices moved to A-03-02',
        demoBadge: 'Demo Flow',
      },
      moreTitle: 'Also available on the warehouse floor',
      moreItems: [
        {
          title: 'Scan to Lookup Device',
          description: 'Scan any IMEI or serial to view current bin, grade, and receiving history.',
        },
        {
          title: 'Warehouse QC Entry',
          description: 'Record or verify inspection status directly from the aisle.',
        },
        {
          title: 'Reprint IMEI Labels',
          description: 'Scan a device on the floor to reprint damaged or missing labels immediately.',
        },
      ],
      requirementsTitle: 'Account & Device Requirements',
      requirementsBody:
        'Giggle PDA requires a team account, connected warehouse backend service, and an Android 8.0+ handheld scanner (PDA).',
      downloadCta: 'Go to PDA Downloads',
      manualCta: 'Read Stock Transfer Manual',
    },
    downloads: {
      eyebrow: 'Downloads',
      title: 'Get Giggle for your platform',
      subtitle:
        'Version numbers, system requirements, QR codes, SHA-256 checksums, and setup notes in one place.',
      desktopHeading: 'Giggle Desktop Tools',
      mobileHeading: 'Mobile & Warehouse PDA',
      pdaRequirementNote: 'Requires a team account, warehouse backend service, and Android PDA hardware.',
    },
    manualQuickJumpsTitle: 'Jump directly to a task',
    manualQuickJumps: [
      { label: 'Bulk Activation & Excel', tab: 'desktop', chapterId: 'desktop-activate' },
      { label: 'USB Device Readout', tab: 'desktop', chapterId: 'desktop-idevice' },
      { label: 'Bulk Label Printing', tab: 'desktop', chapterId: 'desktop-print' },
      { label: 'Start iOS Inspection', tab: 'ios', chapterId: 'ios-flow' },
      { label: 'Stock Transfer (PDA)', tab: 'pda', chapterId: 'pda-modules' },
    ],
  },

  ja: {
    pageTitle: 'Giggle — iPhone 一括アクティベーション・Excel 自動生成・検品ツール',
    nav: {
      desktopTools: 'デスクトップ',
      mobileCheck: 'iPhone 検品',
      warehousePda: '倉庫 PDA',
      downloads: 'ダウンロード',
      manual: '操作マニュアル',
      menuOpen: 'メニューを開く',
      menuClose: 'メニューを閉じる',
    },
    hero: {
      title: '複数台の iPhone を一括アクティベートし、Excel へ自動出力。',
      subtitle:
        'USB で端末情報を読み取り、ラベルを一括印刷。iPhone 本体の機能検品とレポート作成にも対応します。',
      downloadDesktop: 'デスクトップ版をダウンロード',
      viewMobileCheck: 'iPhone 検品を見る',
      otherPlatforms: '他のプラットフォームを選択',
      recommendedPrefix: 'お使いの端末におすすめ',
      windowTitle: 'Giggle デスクトップ · 一括アクティベーション',
      flowLabel: 'Excel へ自動アーカイブ',
      excelTitle: '2026-12-10.xlsx',
      excelSubtitle: '日付・バッチ別に自動保存 · シート Records',
      excelCols: {
        batch: 'バッチ',
        model: 'モデル',
        storage: '容量',
        battery: 'バッテリー',
        status: '状態',
      },
      statusActivated: '完了',
      demoDataNote: 'デモデータ',
    },
    desktopTools: {
      eyebrow: 'デスクトップツール',
      title: 'USB で接続するだけで、端末情報を取得してバッチ処理。',
      subtitle: 'ログイン不要ですぐに利用可能。一括アクティベーション記録、USB 読み取り、ラベル印刷を網羅します。',
      batchActivate: {
        badge: '01 · 一括アクティベーションと Excel 出力',
        title: '複数台を自動アクティベーションし、バッチ別 Excel へ自動保存',
        description:
          '複数台の iPhone を接続してバッチ番号を入力し、自動アクティベーションを有効化。処理結果は日付・バッチごとにローカルの .xlsx へ自動記録されます。',
        resultLabel: '自動出力',
        resultDetail: 'アクティベーション状況と自動生成された YYYY-MM-DD-バッチ.xlsx を手入力なしで取得。',
        manualCta: '保存先とサンプルを見る',
        filePill: '2026-12-10.xlsx',
        pathHint: 'auto_activate/ に日付・バッチ別保存',
      },
      usbReadout: {
        badge: '02 · USB 端末読み取り',
        title: '接続して「信頼」をタップするだけ。主要項目を即表示',
        description:
          'モデル・容量・カラー・IMEI・シリアル番号・バッテリー最大容量と充放電回数を USB 経由で素早く確認できます。',
        fields: ['モデル', '容量', 'カラー', 'IMEI', 'シリアル番号', 'バッテリー健康度・回数'],
        manualCta: 'USB 読み取りマニュアル',
      },
      labelPrinting: {
        badge: '03 · ラベル印刷',
        title: 'USB 読み取りからの即時印刷と Excel 一括印刷',
        description:
          '読み取った端末情報でプレビュー印刷できるほか、テンプレート仕様に沿った Excel を読み込んで一括ラベル印刷も行えます。',
        splitNote: '自動アクティベーション出力と Excel 一括印刷は独立した機能です。プリンター設定はマニュアルをご確認ください。',
        previewTitle: 'デスクトップ ラベルプレビュー',
        physicalTitle: '感熱ラベル出力例',
        demoLabelNote: '50×30mm',
        manualCta: 'プリンター設定・印刷マニュアル',
      },
    },
    giggleCheck: {
      eyebrow: 'Giggle Check · iPhone 検品',
      title: 'iPhone 上で検査・グレード判定・レポート作成を完結。',
      subtitle: '対象 iPhone にアプリを入れて機能検査と外観グレーディングを行い、明確な検査レポートを生成します。',
      steps: [
        {
          step: '01 · 機能検査',
          title: '画面・タッチ・カメラを順に検証',
          description: '画面表示、タッチ軌跡、カメラ、音声、センサーなどの項目をガイドに沿って確認します。',
          alt: 'Giggle Check タッチパネル検査画面',
        },
        {
          step: '02 · 外観グレード判定',
          title: '外観不良を記録しランクを決定',
          description: '画面・フレーム・レンズ・バッテリーの状態を記録し、規定のグレードから最終ランクを選択します。',
          alt: 'Giggle Check 外観グレード判定画面',
        },
        {
          step: '03 · 検査レポート',
          title: '合否明細とグレードを一覧確認',
          description: '完了後、合格・不合格・スキップの内訳と最終グレードをまとめたレポートを確認できます。',
          alt: 'Giggle Check 検査レポート画面',
        },
      ],
      appStoreCta: 'App Store を開く',
      manualCta: '検品マニュアルを見る',
      regionNotice: 'ダウンロードには中国本土以外の Apple ID（App Store）が必要です。',
      storefrontNote: '対象 App Store リージョン',
    },
    gigglePda: {
      eyebrow: 'Giggle PDA · 倉庫オペレーション',
      title: '庫内移動を PDA だけで完結。',
      subtitle: '目標ロケーション選択から IMEI 連続スキャン、送信、完了確認まで現場の移庫フローを一貫サポート。',
      flowSteps: [
        {
          step: 'STEP 01',
          title: '移動先ロケーションを選択',
          detail: '移動先となる棚・ロケーションコードをスキャンまたは選択します。',
          screenTitle: 'ロケーション移動',
          screenBadge: '移動先',
        },
        {
          step: 'STEP 02',
          title: 'IMEI を連続スキャン',
          detail: 'スキャナーキーで対象端末を連続読み取り。重複は自動で除外します。',
          screenTitle: 'スキャン一覧',
          screenBadge: '2 台スキャン済',
        },
        {
          step: 'STEP 03',
          title: '内容を確認して送信',
          detail: '移動先と台数を確認し、ワンタップで移動を確定します。',
          screenTitle: '送信確認',
          screenBadge: '送信待ち',
        },
        {
          step: 'STEP 04',
          title: '移動結果を確認',
          detail: '各端末のロケーション更新結果をその場で確認できます。',
          screenTitle: '移動完了',
          screenBadge: '2/2 成功',
        },
      ],
      mockLabels: {
        targetBin: '移動先ロケーション',
        binValue: 'A-03-02',
        scannedCount: 'スキャン済み端末',
        confirmBtn: '移動を確定して送信',
        successTitle: '庫内移動が完了しました',
        successMeta: '2 台を A-03-02 へ更新済み',
        demoBadge: 'デモ画面',
      },
      moreTitle: '現場で使えるその他の操作',
      moreItems: [
        {
          title: 'スキャン端末照会',
          description: 'IMEI やシリアルをスキャンして現在のロケーションや入庫情報を即確認。',
        },
        {
          title: '倉庫内検品入力',
          description: '倉庫現場で検品ステータスを直接登録・更新できます。',
        },
        {
          title: 'IMEI ラベル再印刷',
          description: '破損・紛失したラベルを現場スキャンから即座に再発行します。',
        },
      ],
      requirementsTitle: 'ご利用条件・動作環境',
      requirementsBody:
        'Giggle PDA の利用には業務アカウントと連携倉庫サービス、および Android 8.0 以上のバーコードスキャナー搭載 PDA が必要です。',
      downloadCta: 'PDA ダウンロードへ',
      manualCta: 'ロケーション移動マニュアル',
    },
    downloads: {
      eyebrow: 'ダウンロード',
      title: 'プラットフォームを選んで開始',
      subtitle: 'バージョン・動作環境・QR コード・SHA-256 チェックサム・導入ガイドをまとめて確認できます。',
      desktopHeading: 'Giggle デスクトップツール',
      mobileHeading: 'モバイル・倉庫 PDA',
      pdaRequirementNote: '業務アカウント、倉庫連携サービス、Android PDA 端末が必要です。',
    },
    manualQuickJumpsTitle: '目的別にマニュアルへ移動',
    manualQuickJumps: [
      { label: '一括アクティベーションと Excel', tab: 'desktop', chapterId: 'desktop-activate' },
      { label: 'USB 読み取り', tab: 'desktop', chapterId: 'desktop-idevice' },
      { label: '一括ラベル印刷', tab: 'desktop', chapterId: 'desktop-print' },
      { label: 'iPhone 検品を始める', tab: 'ios', chapterId: 'ios-flow' },
      { label: 'ロケーション移動', tab: 'pda', chapterId: 'pda-modules' },
    ],
  },

  fr: {
    pageTitle: 'Giggle — Activation par lot iPhone, Excel automatique & Contrôle qualité',
    nav: {
      desktopTools: 'Outils Bureau',
      mobileCheck: 'Contrôle iOS',
      warehousePda: 'PDA Entrepôt',
      downloads: 'Télécharger',
      manual: 'Manuel',
      menuOpen: 'Ouvrir le menu',
      menuClose: 'Fermer le menu',
    },
    hero: {
      title: 'Activez vos iPhone en lot et exportez vos rapports Excel automatiquement.',
      subtitle:
        'Lisez les informations appareil via USB, imprimez vos étiquettes en masse et réalisez vos contrôles qualité sur iPhone.',
      downloadDesktop: 'Télécharger l’outil Bureau',
      viewMobileCheck: 'Voir le contrôle iOS',
      otherPlatforms: 'Choisir une autre plateforme',
      recommendedPrefix: 'Recommandé pour votre appareil',
      windowTitle: 'Giggle Bureau · Activation par lot',
      flowLabel: 'Archivage Excel auto',
      excelTitle: '2026-12-10.xlsx',
      excelSubtitle: 'Classé par date et lot · Feuille Records',
      excelCols: {
        batch: 'Lot',
        model: 'Modèle',
        storage: 'Capacité',
        battery: 'Batterie',
        status: 'Statut',
      },
      statusActivated: 'Activé',
      demoDataNote: 'Données de démo',
    },
    desktopTools: {
      eyebrow: 'Outils Bureau',
      title: 'Branchez vos appareils, lisez le matériel et traitez en lot.',
      subtitle:
        'Utilisable sans connexion : activation par lot avec archivage Excel, lecture USB et impression d’étiquettes.',
      batchActivate: {
        badge: '01 · Activation par lot & Archive Excel',
        title: 'Activation automatique et archivage Excel par lot',
        description:
          'Connectez plusieurs appareils, indiquez un numéro de lot et activez l’option automatique. Chaque appareil est enregistré dans un fichier .xlsx classé par date et par lot.',
        resultLabel: 'Résultat automatique',
        resultDetail: 'Suivi d’activation en direct et fichier YYYY-MM-DD-LOT.xlsx prêt à l’emploi.',
        manualCta: 'Voir le dossier d’archive et l’exemple',
        filePill: '2026-12-10.xlsx',
        pathHint: 'Archivé automatiquement dans auto_activate/',
      },
      usbReadout: {
        badge: '02 · Lecture USB',
        title: 'Branchez, validez « Faire confiance » et vérifiez les champs clés',
        description:
          'Consultez instantanément modèle, capacité, couleur, IMEI, numéro de série ainsi que santé et cycles de batterie.',
        fields: ['Modèle', 'Capacité', 'Couleur', 'IMEI', 'N° de série', 'Batterie & cycles'],
        manualCta: 'Voir le manuel Lecture USB',
      },
      labelPrinting: {
        badge: '03 · Impression d’étiquettes',
        title: 'Impression directe USB ou en lot depuis Excel',
        description:
          'Prévisualisez et imprimez une étiquette depuis l’appareil connecté, ou importez un fichier Excel conforme au modèle pour imprimer en série.',
        splitNote:
          'L’archivage d’activation et l’impression par lot Excel sont indépendants. Voir le manuel pour l’imprimante et les modèles.',
        previewTitle: 'Aperçu d’étiquette Bureau',
        physicalTitle: 'Exemple d’étiquette thermique',
        demoLabelNote: '50×30mm',
        manualCta: 'Configuration imprimante et manuel',
      },
    },
    giggleCheck: {
      eyebrow: 'Giggle Check · Contrôle iOS',
      title: 'Testez, gradez et générez le rapport sur iPhone.',
      subtitle:
        'Effectuez les tests matériels et le grading esthétique directement sur l’iPhone pour obtenir un rapport structuré.',
      steps: [
        {
          step: '01 · Tests fonctionnels',
          title: 'Écran, tactile, caméras et capteurs',
          description: 'Enchaînez les vérifications guidées d’écran, tactile, caméras, audio et capteurs.',
          alt: 'Écran de test tactile Giggle Check sur iPhone',
        },
        {
          step: '02 · Grading esthétique',
          title: 'Notez les défauts et choisissez le grade',
          description: 'Relevez les points esthétiques puis sélectionnez le grade final parmi les niveaux autorisés.',
          alt: 'Écran de grading esthétique Giggle Check sur iPhone',
        },
        {
          step: '03 · Rapport de contrôle',
          title: 'Synthèse complète des résultats et du grade',
          description: 'Consultez les éléments réussis, en échec ou ignorés ainsi que le grade final attribué.',
          alt: 'Rapport de contrôle qualité Giggle Check sur iPhone',
        },
      ],
      appStoreCta: 'Ouvrir l’App Store',
      manualCta: 'Voir le manuel QA',
      regionNotice: 'Nécessite un identifiant Apple hors Chine continentale pour télécharger sur l’App Store.',
      storefrontNote: 'Région App Store',
    },
    gigglePda: {
      eyebrow: 'Giggle PDA · Entrepôt',
      title: 'Transferts de stock réalisés de bout en bout sur PDA.',
      subtitle:
        'Un flux terrain complet pour les opérateurs : choix d’emplacement, scan continu des IMEI, validation et résultat.',
      flowSteps: [
        {
          step: 'Étape 01',
          title: 'Choisir l’emplacement cible',
          detail: 'Scannez ou sélectionnez le code d’emplacement de destination.',
          screenTitle: 'Transfert stock',
          screenBadge: 'Cible',
        },
        {
          step: 'Étape 02',
          title: 'Scanner les IMEI en continu',
          detail: 'Enchaînez les scans matériels avec dédoublonnage instantané.',
          screenTitle: 'Liste scannée',
          screenBadge: '2 scannés',
        },
        {
          step: 'Étape 03',
          title: 'Confirmer et envoyer',
          detail: 'Vérifiez l’emplacement cible et le total avant de valider.',
          screenTitle: 'Confirmation',
          screenBadge: 'Prêt',
        },
        {
          step: 'Étape 04',
          title: 'Vérifier le résultat',
          detail: 'Confirmation immédiate de la mise à jour d’emplacement sur PDA.',
          screenTitle: 'Transfert terminé',
          screenBadge: '2/2 OK',
        },
      ],
      mockLabels: {
        targetBin: 'Emplacement cible',
        binValue: 'A-03-02',
        scannedCount: 'Appareils scannés',
        confirmBtn: 'Confirmer le transfert',
        successTitle: 'Transfert terminé',
        successMeta: '2 appareils déplacés vers A-03-02',
        demoBadge: 'Démo',
      },
      moreTitle: 'Également disponible sur le terrain',
      moreItems: [
        {
          title: 'Recherche par scan',
          description: 'Scannez un IMEI pour consulter emplacement, grade et historique.',
        },
        {
          title: 'Saisie QC en entrepôt',
          description: 'Mettez à jour l’état de contrôle qualité directement en rayon.',
        },
        {
          title: 'Réimpression d’étiquette IMEI',
          description: 'Réimprimez instantanément une étiquette abîmée après scan.',
        },
      ],
      requirementsTitle: 'Compte et prérequis matériels',
      requirementsBody:
        'Giggle PDA nécessite un compte équipe, le service d’entrepôt associé et un terminal PDA Android 8.0+ avec scanner intégré.',
      downloadCta: 'Télécharger le PDA',
      manualCta: 'Manuel transfert de stock',
    },
    downloads: {
      eyebrow: 'Téléchargements',
      title: 'Choisissez votre plateforme',
      subtitle: 'Versions, prérequis système, QR codes, sommes SHA-256 et guide d’installation réunis ici.',
      desktopHeading: 'Giggle Outils Bureau',
      mobileHeading: 'Mobile & PDA Entrepôt',
      pdaRequirementNote: 'Requiert un compte équipe, le service entrepôt et un terminal PDA Android.',
    },
    manualQuickJumpsTitle: 'Accès direct par tâche',
    manualQuickJumps: [
      { label: 'Activation & Archive Excel', tab: 'desktop', chapterId: 'desktop-activate' },
      { label: 'Lecture USB', tab: 'desktop', chapterId: 'desktop-idevice' },
      { label: 'Impression par lot', tab: 'desktop', chapterId: 'desktop-print' },
      { label: 'Démarrer le contrôle iOS', tab: 'ios', chapterId: 'ios-flow' },
      { label: 'Transfert de stock', tab: 'pda', chapterId: 'pda-modules' },
    ],
  },

  es: {
    pageTitle: 'Giggle — Activación por lotes de iPhone, Excel automático e Inspección',
    nav: {
      desktopTools: 'Escritorio',
      mobileCheck: 'Inspección iOS',
      warehousePda: 'PDA Almacén',
      downloads: 'Descargas',
      manual: 'Manual',
      menuOpen: 'Abrir menú',
      menuClose: 'Cerrar menú',
    },
    hero: {
      title: 'Activa iPhones en lote y genera tus reportes de Excel automáticamente.',
      subtitle:
        'Lee datos por USB, imprime etiquetas por lotes y realiza inspecciones completas con informe directamente en el iPhone.',
      downloadDesktop: 'Descargar Escritorio',
      viewMobileCheck: 'Ver Inspección iOS',
      otherPlatforms: 'Elegir otra plataforma',
      recommendedPrefix: 'Recomendado para tu dispositivo',
      windowTitle: 'Giggle Escritorio · Activación por lotes',
      flowLabel: 'Archivo Excel automático',
      excelTitle: '2026-12-10.xlsx',
      excelSubtitle: 'Guardado por fecha y lote · Hoja Records',
      excelCols: {
        batch: 'Lote',
        model: 'Modelo',
        storage: 'Capacidad',
        battery: 'Batería',
        status: 'Estado',
      },
      statusActivated: 'Activado',
      demoDataNote: 'Datos de demo',
    },
    desktopTools: {
      eyebrow: 'Herramientas de Escritorio',
      title: 'Conecta por USB y procesa por lotes.',
      subtitle:
        'Empieza sin iniciar sesión: activación masiva con archivo Excel, lectura USB e impresión de etiquetas.',
      batchActivate: {
        badge: '01 · Activación por lotes y Archivo Excel',
        title: 'Activa en lote y archiva automáticamente en Excel',
        description:
          'Conecta varios iPhones, indica el número de lote y activa el modo automático. Cada registro se guarda por fecha y lote en un archivo .xlsx local.',
        resultLabel: 'Resultado automático',
        resultDetail: 'Estado de activación en vivo y archivo YYYY-MM-DD-LOTE.xlsx sin captura manual.',
        manualCta: 'Ver carpeta de archivo y ejemplo',
        filePill: '2026-12-10.xlsx',
        pathHint: 'Guardado automáticamente en auto_activate/',
      },
      usbReadout: {
        badge: '02 · Lectura USB',
        title: 'Conecta, pulsa Confiar y verifica campos clave',
        description:
          'Consulta modelo, capacidad, color, IMEI, número de serie y salud/ciclos de batería al instante.',
        fields: ['Modelo', 'Capacidad', 'Color', 'IMEI', 'N.º de serie', 'Salud y ciclos batería'],
        manualCta: 'Ver manual de Lectura USB',
      },
      labelPrinting: {
        badge: '03 · Impresión de etiquetas',
        title: 'Imprime desde lectura USB o importa Excel por lotes',
        description:
          'Previsualiza e imprime una etiqueta con los datos leídos por USB, o importa un Excel compatible con la plantilla para imprimir en lote.',
        splitNote:
          'El archivo Excel de activación y la impresión por lotes desde Excel funcionan por separado. Consulta el manual para impresoras y plantillas.',
        previewTitle: 'Vista previa en escritorio',
        physicalTitle: 'Ejemplo de etiqueta térmica',
        demoLabelNote: '50×30mm',
        manualCta: 'Configurar impresora y manual',
      },
    },
    giggleCheck: {
      eyebrow: 'Giggle Check · Inspección iOS',
      title: 'Prueba, clasifica y genera el informe en el iPhone.',
      subtitle:
        'Ejecuta pruebas funcionales y clasificación estética directamente en el iPhone para obtener un informe claro.',
      steps: [
        {
          step: '01 · Pruebas funcionales',
          title: 'Verifica pantalla, táctil, cámaras y más',
          description: 'Recorre pruebas guiadas de pantalla, táctil, cámaras, audio y sensores.',
          alt: 'Pantalla de prueba táctil de Giggle Check en iPhone',
        },
        {
          step: '02 · Clasificación estética',
          title: 'Registra detalles y asigna el grado',
          description: 'Documenta hallazgos en pantalla, marco, lentes y batería, y elige el grado final permitido.',
          alt: 'Pantalla de clasificación estética de Giggle Check en iPhone',
        },
        {
          step: '03 · Informe de inspección',
          title: 'Revisa resultados y grado en un resumen',
          description: 'Obtén el desglose de pruebas aprobadas, fallidas y omitidas junto con el grado final.',
          alt: 'Informe de inspección de Giggle Check en iPhone',
        },
      ],
      appStoreCta: 'Abrir en App Store',
      manualCta: 'Ver manual de inspección',
      regionNotice: 'Requiere un Apple ID fuera de China continental para descargar en App Store.',
      storefrontNote: 'Región de App Store',
    },
    gigglePda: {
      eyebrow: 'Giggle PDA · Almacén',
      title: 'Movimientos internos completados íntegramente en PDA.',
      subtitle:
        'Un flujo real de traslado en almacén: selección de ubicación, escaneo continuo de IMEI, envío y confirmación.',
      flowSteps: [
        {
          step: 'Paso 01',
          title: 'Elegir ubicación destino',
          detail: 'Escanea o selecciona el código de la ubicación de destino.',
          screenTitle: 'Mover ubicación',
          screenBadge: 'Destino',
        },
        {
          step: 'Paso 02',
          title: 'Escanear IMEIs en serie',
          detail: 'Escanea equipos de forma continua con control automático de duplicados.',
          screenTitle: 'Lista escaneada',
          screenBadge: '2 escaneados',
        },
        {
          step: 'Paso 03',
          title: 'Confirmar envío',
          detail: 'Comprueba ubicación destino y cantidad antes de confirmar.',
          screenTitle: 'Confirmar envío',
          screenBadge: 'Listo',
        },
        {
          step: 'Paso 04',
          title: 'Ver resultado del traslado',
          detail: 'Feedback inmediato de cada equipo actualizado en el sistema.',
          screenTitle: 'Traslado completo',
          screenBadge: '2/2 OK',
        },
      ],
      mockLabels: {
        targetBin: 'Ubicación destino',
        binValue: 'A-03-02',
        scannedCount: 'Equipos escaneados',
        confirmBtn: 'Confirmar traslado',
        successTitle: 'Traslado completado',
        successMeta: '2 equipos movidos a A-03-02',
        demoBadge: 'Flujo demo',
      },
      moreTitle: 'También disponible en planta',
      moreItems: [
        {
          title: 'Consulta por escaneo',
          description: 'Escanea un IMEI para ver ubicación actual, grado e historial.',
        },
        {
          title: 'Registro QC en almacén',
          description: 'Actualiza el estado de inspección directamente desde el pasillo.',
        },
        {
          title: 'Reimpresión de etiqueta IMEI',
          description: 'Escanea y reimprime etiquetas dañadas o faltantes al instante.',
        },
      ],
      requirementsTitle: 'Cuenta y requisitos de equipo',
      requirementsBody:
        'Giggle PDA requiere cuenta de equipo, servicio de almacén conectado y un terminal PDA Android 8.0+ con escáner de códigos.',
      downloadCta: 'Ir a descargas PDA',
      manualCta: 'Manual de traslado',
    },
    downloads: {
      eyebrow: 'Descargas',
      title: 'Elige tu plataforma y comienza',
      subtitle: 'Versiones, requisitos del sistema, códigos QR, SHA-256 y guía de instalación en un solo lugar.',
      desktopHeading: 'Giggle Escritorio',
      mobileHeading: 'Móvil y PDA de Almacén',
      pdaRequirementNote: 'Requiere cuenta de equipo, servicio de almacén y terminal PDA Android.',
    },
    manualQuickJumpsTitle: 'Ir directo a una tarea',
    manualQuickJumps: [
      { label: 'Activación y Archivo Excel', tab: 'desktop', chapterId: 'desktop-activate' },
      { label: 'Lectura USB', tab: 'desktop', chapterId: 'desktop-idevice' },
      { label: 'Impresión por lotes', tab: 'desktop', chapterId: 'desktop-print' },
      { label: 'Iniciar inspección iOS', tab: 'ios', chapterId: 'ios-flow' },
      { label: 'Traslado de ubicación', tab: 'pda', chapterId: 'pda-modules' },
    ],
  },

  it: {
    pageTitle: 'Giggle — Attivazione a lotti iPhone, Excel automatico e Controllo qualità',
    nav: {
      desktopTools: 'Desktop',
      mobileCheck: 'Controllo iOS',
      warehousePda: 'PDA Magazzino',
      downloads: 'Download',
      manual: 'Manuale',
      menuOpen: 'Apri menu',
      menuClose: 'Chiudi menu',
    },
    hero: {
      title: 'Attiva gli iPhone in blocco e genera file Excel in automatico.',
      subtitle:
        'Leggi i dati dispositivo via USB, stampa etichette in blocco ed esegui il controllo qualità con report su iPhone.',
      downloadDesktop: 'Scarica Strumenti Desktop',
      viewMobileCheck: 'Vedi Controllo iOS',
      otherPlatforms: 'Scegli un’altra piattaforma',
      recommendedPrefix: 'Consigliato per il tuo dispositivo',
      windowTitle: 'Giggle Desktop · Attivazione a lotti',
      flowLabel: 'Archiviazione Excel auto',
      excelTitle: '2026-12-10.xlsx',
      excelSubtitle: 'Salvato per data e lotto · Foglio Records',
      excelCols: {
        batch: 'Lotto',
        model: 'Modello',
        storage: 'Memoria',
        battery: 'Batteria',
        status: 'Stato',
      },
      statusActivated: 'Attivato',
      demoDataNote: 'Dati demo',
    },
    desktopTools: {
      eyebrow: 'Strumenti Desktop',
      title: 'Collega via USB ed elabora a lotti.',
      subtitle:
        'Pronto all’uso senza login: attivazione a lotti con archivio Excel, lettura USB e stampa etichette.',
      batchActivate: {
        badge: '01 · Attivazione a lotti e Archivio Excel',
        title: 'Attiva in blocco con archiviazione Excel automatica',
        description:
          'Collega più dispositivi, inserisci il numero di lotto e attiva la modalità automatica. I record vengono salvati per data e lotto in un file .xlsx locale.',
        resultLabel: 'Output automatico',
        resultDetail: 'Stato attivazione in tempo reale e file YYYY-MM-DD-LOTTO.xlsx senza inserimento manuale.',
        manualCta: 'Vedi cartella archivio ed esempio',
        filePill: '2026-12-10.xlsx',
        pathHint: 'Salvato in automatico in auto_activate/',
      },
      usbReadout: {
        badge: '02 · Lettura USB',
        title: 'Collega, autorizza e controlla i dati essenziali',
        description:
          'Visualizza subito modello, memoria, colore, IMEI, numero di serie, salute e cicli della batteria.',
        fields: ['Modello', 'Memoria', 'Colore', 'IMEI', 'Seriale', 'Salute e cicli batteria'],
        manualCta: 'Manuale Lettura USB',
      },
      labelPrinting: {
        badge: '03 · Stampa etichette',
        title: 'Stampa da lettura USB o importa Excel per stampa a lotti',
        description:
          'Visualizza l’anteprima e stampa direttamente dal dispositivo collegato, oppure importa un file Excel conforme al modello per la stampa massiva.',
        splitNote:
          'Archiviazione Excel di attivazione e stampa a lotti da Excel sono flussi separati. Vedi il manuale per stampante e modelli.',
        previewTitle: 'Anteprima etichetta Desktop',
        physicalTitle: 'Esempio etichetta termica',
        demoLabelNote: '50×30mm',
        manualCta: 'Configurazione stampante e manuale',
      },
    },
    giggleCheck: {
      eyebrow: 'Giggle Check · Controllo iOS',
      title: 'Test, grading e report direttamente su iPhone.',
      subtitle:
        'Esegui controlli hardware e classificazione estetica sul dispositivo stesso, generando un report strutturato.',
      steps: [
        {
          step: '01 · Test funzionali',
          title: 'Verifica schermo, touch, fotocamere e sensori',
          description: 'Completa i test guidati su display, touchscreen, fotocamere, audio e sensori.',
          alt: 'Schermata test touchscreen Giggle Check su iPhone',
        },
        {
          step: '02 · Grading estetico',
          title: 'Registra difetti e seleziona il grado',
          description: 'Annota eventuali imperfezioni su schermo, scocca, lenti e batteria e assegna il grado finale.',
          alt: 'Schermata grading estetico Giggle Check su iPhone',
        },
        {
          step: '03 · Report di ispezione',
          title: 'Riepilogo completo di esiti e grado finale',
          description: 'Consulta in un colpo d’occhio test superati, falliti o saltati insieme al grado assegnato.',
          alt: 'Report di ispezione Giggle Check su iPhone',
        },
      ],
      appStoreCta: 'Apri su App Store',
      manualCta: 'Leggi il manuale QA',
      regionNotice: 'Richiede un Apple ID al di fuori della Cina continentale per il download su App Store.',
      storefrontNote: 'Area App Store',
    },
    gigglePda: {
      eyebrow: 'Giggle PDA · Magazzino',
      title: 'Trasferimenti interni gestiti interamente su PDA.',
      subtitle:
        'Un flusso operativo reale in magazzino: scelta ubicazione, scansione continua IMEI, invio e conferma.',
      flowSteps: [
        {
          step: 'Fase 01',
          title: 'Seleziona ubicazione',
          detail: 'Scansiona o seleziona il codice dell’ubicazione di destinazione.',
          screenTitle: 'Sposta ubicazione',
          screenBadge: 'Destinazione',
        },
        {
          step: 'Fase 02',
          title: 'Scansiona gli IMEI',
          detail: 'Scansiona i dispositivi in sequenza con deduplicazione immediata.',
          screenTitle: 'Lista scansioni',
          screenBadge: '2 scansionati',
        },
        {
          step: 'Fase 03',
          title: 'Conferma e invia',
          detail: 'Controlla destinazione e conteggio prima di inviare il trasferimento.',
          screenTitle: 'Conferma invio',
          screenBadge: 'Pronto',
        },
        {
          step: 'Fase 04',
          title: 'Verifica il risultato',
          detail: 'Conferma immediata dell’aggiornamento ubicazione su PDA.',
          screenTitle: 'Completato',
          screenBadge: '2/2 OK',
        },
      ],
      mockLabels: {
        targetBin: 'Ubicazione target',
        binValue: 'A-03-02',
        scannedCount: 'Dispositivi scansionati',
        confirmBtn: 'Conferma trasferimento',
        successTitle: 'Trasferimento completato',
        successMeta: '2 dispositivi spostati in A-03-02',
        demoBadge: 'Flusso demo',
      },
      moreTitle: 'Disponibile anche in corsia',
      moreItems: [
        {
          title: 'Ricerca via scansione',
          description: 'Scansiona un IMEI per vedere ubicazione, grado e storico.',
        },
        {
          title: 'Inserimento QC magazzino',
          description: 'Aggiorna lo stato di ispezione direttamente sul posto.',
        },
        {
          title: 'Ristampa etichetta IMEI',
          description: 'Scansiona il dispositivo per ristampare subito etichette danneggiate.',
        },
      ],
      requirementsTitle: 'Account e requisiti hardware',
      requirementsBody:
        'Giggle PDA richiede un account team, il servizio magazzino collegato e un terminale PDA Android 8.0+ con scanner barcode.',
      downloadCta: 'Vai ai download PDA',
      manualCta: 'Manuale spostamento ubicazione',
    },
    downloads: {
      eyebrow: 'Download',
      title: 'Scegli la tua piattaforma',
      subtitle: 'Versioni, requisiti di sistema, codici QR, SHA-256 e guida di installazione in un unico punto.',
      desktopHeading: 'Giggle Strumenti Desktop',
      mobileHeading: 'Mobile e PDA Magazzino',
      pdaRequirementNote: 'Richiede account team, servizio magazzino e terminale PDA Android.',
    },
    manualQuickJumpsTitle: 'Vai subito a un’attività',
    manualQuickJumps: [
      { label: 'Attivazione e Archivio Excel', tab: 'desktop', chapterId: 'desktop-activate' },
      { label: 'Lettura USB', tab: 'desktop', chapterId: 'desktop-idevice' },
      { label: 'Stampa etichette a lotti', tab: 'desktop', chapterId: 'desktop-print' },
      { label: 'Avvia controllo iOS', tab: 'ios', chapterId: 'ios-flow' },
      { label: 'Spostamento ubicazione', tab: 'pda', chapterId: 'pda-modules' },
    ],
  },
}
