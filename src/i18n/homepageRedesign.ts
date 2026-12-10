import type { Locale } from './types'

export interface PassportEvent {
  time: string
  title: string
  detail: string
  system: string
}

export interface HomepageRedesignCopy {
  nav: {
    lifecycle: string
    desktop: string
    check: string
  }
  pageTitles: {
    desktop: string
    check: string
    lifecycle: string
  }
  hero: {
    eyebrow: string
    titleLine1: string
    titleLine2: string
    subtitle: string
    downloadDesktop: string
    exploreCheck: string
    tags: [string, string, string, string]
    desktopBadge: string
    desktopCaption: string
    labelBadge: string
    iosBadge: string
    excelBadge: string
  }
  productsSection: {
    eyebrow: string
    title: string
  }
  desktopBento: {
    eyebrow: string
    title: string
    subtitle: string
    batchActivate: {
      title: string
      description: string
      pill: string
    }
    usbReadout: {
      title: string
      description: string
      pill: string
      fields: [string, string, string, string, string, string]
    }
    excelArchive: {
      title: string
      number: string
      unit: string
      detail: string
    }
    labelPrinting: {
      title: string
      description: string
      cta: string
    }
    exploreAllCta: string
    manualCta: string
  }
  checkCompact: {
    eyebrow: string
    title: string
    statNumber: string
    statUnit: string
    statBreakdown: string
    expandChecklist: string
    collapseChecklist: string
    exploreDetailCta: string
  }
  manifesto: {
    eyebrow: string
    title: string
    body: string
  }
  insideGiggleTech: {
    eyebrow: string
    titleLine1: string
    titleLine2: string
    subtitle: string
    pathA: { tag: string; title: string; flow: string }
    pathB: { tag: string; title: string; flow: string }
    unified: { eyebrow: string; title: string }
    stages: [
      { step: string; title: string; sub: string },
      { step: string; title: string; sub: string },
      { step: string; title: string; sub: string },
      { step: string; title: string; sub: string },
    ]
    capabilities: [
      { id: 'procurement'; title: string; description: string },
      { id: 'quality'; title: string; description: string },
      { id: 'location'; title: string; description: string },
      { id: 'delivery'; title: string; description: string },
    ]
    pillars: [
      { title: string; sub: string },
      { title: string; sub: string },
      { title: string; sub: string },
    ]
    detailCta: string
  }
  devicePassport: {
    eyebrow: string
    model: string
    spec: string
    imeiMasked: string
    statusBadge: string
    metrics: {
      hardwareLabel: string
      hardwareValue: string
      gradeLabel: string
      gradeValue: string
      batteryLabel: string
      batteryValue: string
    }
    timelineEyebrow: string
    events: [
      PassportEvent,
      PassportEvent,
      PassportEvent,
      PassportEvent,
      PassportEvent,
      PassportEvent,
    ]
    disclaimer: string
  }
  reportStrip: {
    title: string
    subtitle: string
    placeholder: string
    button: string
  }
  closingCta: {
    eyebrow: string
    title: string
    subtitle: string
    downloadsBtn: string
    docsBtn: string
    apiBtn: string
  }
  downloadsGroups: {
    publicBadge: string
    internalBadge: string
  }
  detailPages: {
    backToOverview: string
    desktopEyebrow: string
    desktopTitle: string
    desktopSubtitle: string
    checkEyebrow: string
    checkTitle: string
    checkSubtitle: string
    lifecycleEyebrow: string
    lifecycleTitle: string
    lifecycleSubtitle: string
  }
}

export const homepageRedesignCopy: Record<Locale, HomepageRedesignCopy> = {
  'zh-CN': {
    nav: {
      lifecycle: '内部管控',
      desktop: '桌面工具',
      check: '手机质检',
    },
    pageTitles: {
      desktop: 'Giggle Desktop 桌面工具 — GiggleTech',
      check: 'Giggle Check 手机质检 — GiggleTech',
      lifecycle: '内部管控与全生命周期追溯 — GiggleTech',
    },
    hero: {
      eyebrow: 'TOOLS BUILT FOR REAL WORK',
      titleLine1: '批量激活，自动打标。',
      titleLine2: '设备处理，简单一点。',
      subtitle:
        '从 iPhone 批量激活、硬件信息读取到标签打印与专业质检，为每天与智能设备打交道的人而打造。',
      downloadDesktop: '下载桌面工具',
      exploreCheck: '探索手机质检',
      tags: ['批量激活', '自动归档', '批量打标', '43 项质检'],
      desktopBadge: 'Giggle Desktop · macOS & Windows',
      desktopCaption:
        '勾选「自动激活」后无需手动点击，插上手机一经识别即自动下发激活指令，支持最多 8 台设备同时激活。',
      labelBadge: '热敏标签直出',
      iosBadge: 'Giggle Check · iOS',
      excelBadge: '19 列 Excel 自动归档',
    },
    productsSection: {
      eyebrow: '01 / PRODUCTS',
      title: '专注效率的两款工具。',
    },
    desktopBento: {
      eyebrow: 'GIGGLE DESKTOP',
      title: '插上数据线，剩下的交给 Giggle。',
      subtitle: '免登录，直接使用。为设备处理工作台打造。',
      batchActivate: {
        title: '批量激活。',
        description:
          '勾选「自动激活」后无需手动点击——插上手机一经识别即自动下发激活指令，支持最多 8 台设备同时激活，并按日期与批次自动归档。',
        pill: '按日期与批次自动记录',
      },
      usbReadout: {
        title: 'USB 读机',
        description: '插线即读取核心硬件与电池参数，无需手动抄录。',
        pill: '即插即读',
        fields: ['IMEI', '序列号 SN', '机型', '容量', '颜色', '电池健康'],
      },
      excelArchive: {
        title: '激活自动归档 Excel',
        number: '19',
        unit: '列激活记录自动写入',
        detail: '批量激活完成时自动按日期与批次保存 .xlsx，含 IMEI、SN、电池健康、循环次数、地区版本与 JSON 原始快照。',
      },
      labelPrinting: {
        title: '批量打标。',
        description: 'USB 直读出标，或导入 Excel 批量打印。支持自定义热敏标签模板。',
        cta: '了解标签打印',
      },
      exploreAllCta: '查看全部桌面工具功能',
      manualCta: '使用手册',
    },
    checkCompact: {
      eyebrow: 'GIGGLE CHECK',
      title: '不只是检测，更是专业的质量判断。',
      statNumber: '43',
      statUnit: '项',
      statBreakdown: '37 项硬件检测 + 6 项外观与定级',
      expandChecklist: '展开 43 项完整检测清单',
      collapseChecklist: '收起完整检测清单',
      exploreDetailCta: '了解手机质检详情',
    },
    manifesto: {
      eyebrow: 'BUILT FROM EXPERIENCE',
      title: '源于真实业务，服务真实需求。',
      body: '我们不仅研发工具，更在真实业务中使用这些工具。从每一台设备的处理，到每一次业务流转，我们用自主研发的软件体系，让效率与质量管理真正落地。',
    },
    insideGiggleTech: {
      eyebrow: '02 / INSIDE GIGGLETECH',
      titleLine1: '从采购到交付。',
      titleLine2: '每一台设备，都有迹可循。',
      subtitle: '我们自主研发并使用的 ERP、Desktop、PDA 与 iOS 质检体系，以 IMEI 串联设备全生命周期。',
      pathA: {
        tag: 'PATH A',
        title: '卖场采购',
        flow: '现场激活 → iOS 质检 → 回仓',
      },
      pathB: {
        tag: 'PATH B',
        title: '投标采购',
        flow: '整批到仓 → 点收 → 激活',
      },
      unified: {
        eyebrow: 'UNIFIED DEVICE IDENTITY',
        title: 'IMEI · 一机一码',
      },
      stages: [
        { step: '01', title: '采购入库', sub: '单据核验' },
        { step: '02', title: '质检上架', sub: '品质核验' },
        { step: '03', title: '库位移动', sub: '位置留痕' },
        { step: '04', title: '装箱出库', sub: '交付核验' },
      ],
      capabilities: [
        {
          id: 'procurement',
          title: '采购有依据',
          description: '关联采购订单，逐台读取 IMEI 并核对收货数量。',
        },
        {
          id: 'quality',
          title: '质量有标准',
          description: '功能质检、外观分级与异常问题形成独立记录。',
        },
        {
          id: 'location',
          title: '库存有位置',
          description: '库内每一次物理移动均通过 PDA 扫码登记。',
        },
        {
          id: 'delivery',
          title: '交付有核验',
          description: '按箱扫码，逐台核对 SKU、等级与销售订单。',
        },
      ],
      pillars: [
        { title: '一机一码', sub: '设备独立建档' },
        { title: '全程留痕', sub: '每一次库位移动' },
        { title: '逐台核验', sub: '装箱与订单匹配' },
      ],
      detailCta: '深入了解我们的内部管控体系',
    },
    devicePassport: {
      eyebrow: 'DEVICE PASSPORT / 设备数字护照',
      model: 'iPhone 14',
      spec: '128 GB · Blue · Grade A',
      imeiMasked: 'IMEI: 35•••••••••1409',
      statusBadge: '已出库',
      metrics: {
        hardwareLabel: '硬件检测',
        hardwareValue: '37/37',
        gradeLabel: '外观等级',
        gradeValue: 'A',
        batteryLabel: '电池健康',
        batteryValue: '96%',
      },
      timelineEyebrow: 'IMEI TRACEABILITY / 生命周期记录',
      events: [
        {
          time: '09:12',
          title: '设备激活与硬件建档',
          detail: '读取机型、容量、颜色、IMEI、序列号',
          system: 'Giggle Desktop',
        },
        {
          time: '09:26',
          title: '功能质检完成',
          detail: '37 项硬件检测通过，完成外观定级',
          system: 'Giggle Check',
        },
        {
          time: '10:05',
          title: '采购入库与贴标',
          detail: '关联采购订单 PO-••••，打印双条码标签',
          system: 'Desktop + ERP',
        },
        {
          time: '10:48',
          title: '质检分类与上架',
          detail: 'Grade A · 收货区 → 可售区 A-03',
          system: 'Giggle PDA',
        },
        {
          time: '14:32',
          title: '库位移动',
          detail: '可售区 A-03 → 待发货区',
          system: 'Giggle PDA',
        },
        {
          time: '16:08',
          title: '装箱核验与出库',
          detail: '关联销售订单 SO-•••• · 箱号 02',
          system: 'PDA + ERP',
        },
      ],
      disclaimer: '脱敏演示档案，非真实设备业务记录。',
    },
    reportStrip: {
      title: '设备质量，有据可查。',
      subtitle: '输入设备 IMEI，查询 GiggleTech 完整硬件质检与外观定级报告。',
      placeholder: '输入 15 位设备 IMEI',
      button: '查询报告',
    },
    closingCta: {
      eyebrow: 'GET STARTED',
      title: '开始使用 Giggle。',
      subtitle: '免费下载桌面工具与 iOS 质检端，或查阅操作手册与开发者 API。',
      downloadsBtn: '前往下载中心',
      docsBtn: '阅读文档',
      apiBtn: '开发者 API',
    },
    downloadsGroups: {
      publicBadge: '公开免费工具',
      internalBadge: '企业内部终端 · 需团队账号',
    },
    detailPages: {
      backToOverview: '返回首页概览',
      desktopEyebrow: 'GIGGLE DESKTOP',
      desktopTitle: '为设备处理工作台而生的桌面工具。',
      desktopSubtitle: '免登录即用，完整支持批量激活自动归档、USB 深度读机与热敏标签批量打印。',
      checkEyebrow: 'GIGGLE CHECK · iOS',
      checkTitle: '43 项标准化手机质检体系。',
      checkSubtitle: '37 项硬件功能检测加 6 项外观与定级，每项均对应清晰的判定标准与操作手册。',
      lifecycleEyebrow: 'INSIDE GIGGLETECH',
      lifecycleTitle: 'GiggleTech 内部全生命周期管控体系。',
      lifecycleSubtitle: '卖场采购与投标采购双轨汇入，通过自研 ERP 与 PDA 覆盖从入库到装箱出库的每一个管控节点。',
    },
  },

  'zh-TW': {
    nav: {
      lifecycle: '內部管控',
      desktop: '桌面工具',
      check: '手機質檢',
    },
    pageTitles: {
      desktop: 'Giggle Desktop 桌面工具 — GiggleTech',
      check: 'Giggle Check 手機質檢 — GiggleTech',
      lifecycle: '內部管控與全生命週期追溯 — GiggleTech',
    },
    hero: {
      eyebrow: 'TOOLS BUILT FOR REAL WORK',
      titleLine1: '批次啟用，自動列印標籤。',
      titleLine2: '裝置作業流程，從此更順手。',
      subtitle:
        '從 iPhone 批次啟用、硬體資訊讀取到標籤列印與專業質檢，為每天處理智慧裝置的團隊而打造。',
      downloadDesktop: '下載桌面工具',
      exploreCheck: '探索手機質檢',
      tags: ['批次啟用', '自動歸檔', '標籤列印', '43 項檢測'],
      desktopBadge: 'Giggle Desktop · macOS & Windows',
      desktopCaption:
        '勾選「自動啟用」後無需手動點擊，插上手機一經識別即自動下發啟用指令，支援最多 8 台裝置同時啟用。',
      labelBadge: '熱感標籤直出',
      iosBadge: 'Giggle Check · iOS',
      excelBadge: '19 欄 Excel 自動歸檔',
    },
    productsSection: {
      eyebrow: '01 / PRODUCTS',
      title: '專注效率的兩款工具。',
    },
    desktopBento: {
      eyebrow: 'GIGGLE DESKTOP',
      title: '插上傳輸線，剩下的交給 Giggle。',
      subtitle: '免登入，直接使用。為裝置處理工作台打造。',
      batchActivate: {
        title: '批次啟用。',
        description:
          '勾選「自動啟用」後無需手動點擊——插上手機一經識別即自動下發啟用指令，支援最多 8 台裝置同時啟用，並依日期與批次自動歸檔。',
        pill: '依日期與批次自動記錄',
      },
      usbReadout: {
        title: 'USB 讀機',
        description: '插線即讀取核心硬體與電池參數，無需手動抄錄。',
        pill: '即插即讀',
        fields: ['IMEI', '序號 SN', '機型', '容量', '顏色', '電池健康'],
      },
      excelArchive: {
        title: '啟用自動歸檔 Excel',
        number: '19',
        unit: '欄啟用記錄自動寫入',
        detail: '批次啟用完成時自動依日期與批次儲存 .xlsx，含 IMEI、SN、電池健康、循環次數、地區版本與 JSON 原始快照。',
      },
      labelPrinting: {
        title: '批次列印標籤',
        description: 'USB 直讀即可出標，或匯入 Excel 批次列印，支援自訂熱感標籤範本。',
        cta: '了解標籤列印',
      },
      exploreAllCta: '查看全部桌面工具功能',
      manualCta: '使用手冊',
    },
    checkCompact: {
      eyebrow: 'GIGGLE CHECK',
      title: '不只是檢測，更是專業的品質判斷。',
      statNumber: '43',
      statUnit: '項',
      statBreakdown: '37 項硬體檢測 + 6 項外觀與分級',
      expandChecklist: '展開 43 項完整檢測清單',
      collapseChecklist: '收合完整檢測清單',
      exploreDetailCta: '了解手機質檢詳情',
    },
    manifesto: {
      eyebrow: 'BUILT FROM EXPERIENCE',
      title: '源於真實業務，服務真實需求。',
      body: '我們不僅研發工具，更在真實業務中使用這些工具。從每一台裝置的處理，到每一次業務流轉，我們以自主研發的軟體體系讓效率與品質管理真正落地。',
    },
    insideGiggleTech: {
      eyebrow: '02 / INSIDE GIGGLETECH',
      titleLine1: '從採購到交付。',
      titleLine2: '每一台裝置，都有跡可循。',
      subtitle: '我們自主研發並使用的 ERP、Desktop、PDA 與 iOS 質檢體系，以 IMEI 串聯裝置全生命週期。',
      pathA: {
        tag: 'PATH A',
        title: '賣場採購',
        flow: '現場啟用 → iOS 質檢 → 回倉',
      },
      pathB: {
        tag: 'PATH B',
        title: '投標採購',
        flow: '整批到倉 → 點收 → 啟用',
      },
      unified: {
        eyebrow: 'UNIFIED DEVICE IDENTITY',
        title: 'IMEI · 一機一碼',
      },
      stages: [
        { step: '01', title: '採購入庫', sub: '單據核驗' },
        { step: '02', title: '質檢上架', sub: '品質核驗' },
        { step: '03', title: '儲位移動', sub: '位置留痕' },
        { step: '04', title: '裝箱出庫', sub: '交付核驗' },
      ],
      capabilities: [
        {
          id: 'procurement',
          title: '採購有依據',
          description: '關聯採購訂單，逐台讀取 IMEI 並核對收貨數量。',
        },
        {
          id: 'quality',
          title: '品質有標準',
          description: '功能質檢、外觀分級與異常問題形成獨立記錄。',
        },
        {
          id: 'location',
          title: '庫存有位置',
          description: '倉內每一次實體移動均透過 PDA 掃碼登記。',
        },
        {
          id: 'delivery',
          title: '交付有核驗',
          description: '按箱掃碼，逐台核對 SKU、等級與銷售訂單。',
        },
      ],
      pillars: [
        { title: '一機一碼', sub: '裝置獨立建檔' },
        { title: '全程留痕', sub: '每一次儲位移動' },
        { title: '逐台核驗', sub: '裝箱與訂單匹配' },
      ],
      detailCta: '深入了解我們的內部管控體系',
    },
    devicePassport: {
      eyebrow: 'DEVICE PASSPORT / 裝置數位護照',
      model: 'iPhone 14',
      spec: '128 GB · Blue · Grade A',
      imeiMasked: 'IMEI: 35•••••••••1409',
      statusBadge: '已出庫',
      metrics: {
        hardwareLabel: '硬體檢測',
        hardwareValue: '37/37',
        gradeLabel: '外觀等級',
        gradeValue: 'A',
        batteryLabel: '電池健康',
        batteryValue: '96%',
      },
      timelineEyebrow: 'IMEI TRACEABILITY / 生命週期記錄',
      events: [
        {
          time: '09:12',
          title: '裝置啟用與硬體建檔',
          detail: '讀取機型、容量、顏色、IMEI、序號',
          system: 'Giggle Desktop',
        },
        {
          time: '09:26',
          title: '功能質檢完成',
          detail: '37 項硬體檢測通過，完成外觀分級',
          system: 'Giggle Check',
        },
        {
          time: '10:05',
          title: '採購入庫與貼標',
          detail: '關聯採購訂單 PO-••••，列印雙條碼標籤',
          system: 'Desktop + ERP',
        },
        {
          time: '10:48',
          title: '質檢分類與上架',
          detail: 'Grade A · 收貨區 → 可售區 A-03',
          system: 'Giggle PDA',
        },
        {
          time: '14:32',
          title: '儲位移動',
          detail: '可售區 A-03 → 待出貨區',
          system: 'Giggle PDA',
        },
        {
          time: '16:08',
          title: '裝箱核驗與出庫',
          detail: '關聯銷售訂單 SO-•••• · 箱號 02',
          system: 'PDA + ERP',
        },
      ],
      disclaimer: '去識別化示範檔案，非真實裝置業務記錄。',
    },
    reportStrip: {
      title: '裝置品質，有據可查。',
      subtitle: '輸入裝置 IMEI，查詢 GiggleTech 完整硬體質檢與外觀分級報告。',
      placeholder: '輸入 15 位裝置 IMEI',
      button: '查詢報告',
    },
    closingCta: {
      eyebrow: 'GET STARTED',
      title: '開始使用 Giggle。',
      subtitle: '免費下載桌面工具與 iOS 質檢端，或查閱操作手冊與開發者 API。',
      downloadsBtn: '前往下載中心',
      docsBtn: '閱讀文件',
      apiBtn: '開發者 API',
    },
    downloadsGroups: {
      publicBadge: '公開免費工具',
      internalBadge: '企業內部終端 · 需團隊帳號',
    },
    detailPages: {
      backToOverview: '返回首頁概覽',
      desktopEyebrow: 'GIGGLE DESKTOP',
      desktopTitle: '為裝置處理工作台而生的桌面工具。',
      desktopSubtitle: '免登入即用，完整支援批次啟用自動歸檔、USB 深度讀機與熱感標籤批次列印。',
      checkEyebrow: 'GIGGLE CHECK · iOS',
      checkTitle: '43 項標準化手機質檢體系。',
      checkSubtitle: '37 項硬體功能檢測加 6 項外觀與分級，每項均對應清晰的判定標準與操作手冊。',
      lifecycleEyebrow: 'INSIDE GIGGLETECH',
      lifecycleTitle: 'GiggleTech 內部全生命週期管控體系。',
      lifecycleSubtitle: '賣場採購與投標採購雙軌匯入，透過自研 ERP 與 PDA 涵蓋從入庫到裝箱出庫的每一個管控節點。',
    },
  },

  en: {
    nav: {
      lifecycle: 'Operations',
      desktop: 'Desktop',
      check: 'Giggle Check',
    },
    pageTitles: {
      desktop: 'Giggle Desktop — GiggleTech',
      check: 'Giggle Check — GiggleTech',
      lifecycle: 'Inside GiggleTech — Full Lifecycle Traceability',
    },
    hero: {
      eyebrow: 'TOOLS BUILT FOR REAL WORK',
      titleLine1: 'Activate iPhones in bulk. Print labels automatically.',
      titleLine2: 'Smarter workflows for device operations.',
      subtitle:
        'From multi-device iPhone activation and instant USB hardware diagnostics to automated thermal labeling and 43-point inspections—built for teams operating at scale.',
      downloadDesktop: 'Download Desktop',
      exploreCheck: 'Explore Giggle Check',
      tags: ['Bulk Activation', 'Auto Archiving', 'Thermal Labels', '43-Point QC'],
      desktopBadge: 'Giggle Desktop · macOS & Windows',
      desktopCaption:
        'Enable Auto-activate for hands-free operation—activation starts the moment a phone is detected over USB, supporting up to 8 devices in parallel.',
      labelBadge: 'Thermal Label Output',
      iosBadge: 'Giggle Check · iOS',
      excelBadge: '19-Column Excel Archive',
    },
    productsSection: {
      eyebrow: '01 / PRODUCTS',
      title: 'Two focused tools, built for daily throughput.',
    },
    desktopBento: {
      eyebrow: 'GIGGLE DESKTOP',
      title: 'Plug in the cable. Let Giggle handle the rest.',
      subtitle: 'No account required. Ready out of the box for high-volume device benches.',
      batchActivate: {
        title: 'Bulk Activation',
        description:
          'Enable Auto-activate for completely hands-free operation—the moment an iPhone is detected over USB, activation starts automatically. Activate up to 8 devices in parallel and archive every batch by date.',
        pill: 'Auto-logged by date & batch',
      },
      usbReadout: {
        title: 'USB Readout',
        description: 'Read core hardware specs and battery telemetry over USB instantly—zero manual entry.',
        pill: 'Plug & Read',
        fields: ['IMEI', 'Serial No.', 'Model', 'Storage', 'Color', 'Battery Health'],
      },
      excelArchive: {
        title: 'Auto Excel Archiving',
        number: '19',
        unit: 'fields saved on activation',
        detail:
          'Saved automatically to .xlsx by date and batch during activation—including IMEI, S/N, battery health, cycle count, region code, and raw JSON.',
      },
      labelPrinting: {
        title: 'Automated Label Printing',
        description:
          'Print straight from USB readout or import Excel spreadsheets in bulk with customizable thermal templates.',
        cta: 'Learn about label printing',
      },
      exploreAllCta: 'Explore all Desktop features',
      manualCta: 'User Manual',
    },
    checkCompact: {
      eyebrow: 'GIGGLE CHECK',
      title: 'Beyond basic tests—consistent, verifiable quality grading.',
      statNumber: '43',
      statUnit: 'checks',
      statBreakdown: '37 hardware diagnostics + 6 cosmetic & grading checks',
      expandChecklist: 'Expand full 43-point checklist',
      collapseChecklist: 'Collapse checklist',
      exploreDetailCta: 'Explore Giggle Check',
    },
    manifesto: {
      eyebrow: 'BUILT FROM EXPERIENCE',
      title: 'Born from real operations. Built for real teams.',
      body: 'We don’t just build software—we run our own operations on it every day. From single-unit intake to final dispatch, our in-house platform turns speed and quality control into repeatable standards.',
    },
    insideGiggleTech: {
      eyebrow: '02 / INSIDE GIGGLETECH',
      titleLine1: 'From sourcing to delivery.',
      titleLine2: 'Every device, fully traceable.',
      subtitle:
        'Our in-house ERP, Desktop, PDA, and iOS inspection suite links every stage of a device lifecycle by its unique IMEI.',
      pathA: {
        tag: 'PATH A',
        title: 'Market Sourcing',
        flow: 'On-site Activation → iOS QC → Warehouse',
      },
      pathB: {
        tag: 'PATH B',
        title: 'Tender / Bulk Sourcing',
        flow: 'Bulk Arrival → Intake Count → Activation',
      },
      unified: {
        eyebrow: 'UNIFIED DEVICE IDENTITY',
        title: 'IMEI · One Device, One Record',
      },
      stages: [
        { step: '01', title: 'Inbound', sub: 'PO Verification' },
        { step: '02', title: 'QC & Putaway', sub: 'Grade Verified' },
        { step: '03', title: 'Bin Transfer', sub: 'Location Logged' },
        { step: '04', title: 'Outbound Pack', sub: 'Order Matched' },
      ],
      capabilities: [
        {
          id: 'procurement',
          title: 'Verified Procurement',
          description: 'Linked to purchase orders, reading every IMEI and verifying inbound counts.',
        },
        {
          id: 'quality',
          title: 'Standardized Quality',
          description: 'Functional diagnostics, cosmetic grades, and defect notes stored per unit.',
        },
        {
          id: 'location',
          title: 'Tracked Inventory',
          description: 'Every physical bin move inside the warehouse is scanned and logged on PDA.',
        },
        {
          id: 'delivery',
          title: 'Verified Fulfillment',
          description: 'Carton-level scanning verifies SKU, grade, and sales order before dispatch.',
        },
      ],
      pillars: [
        { title: 'One Device, One ID', sub: 'Independent IMEI profile' },
        { title: 'Full Audit Trail', sub: 'Every bin movement logged' },
        { title: 'Unit-Level Verification', sub: 'Carton matched to order' },
      ],
      detailCta: 'Explore our internal operations platform',
    },
    devicePassport: {
      eyebrow: 'DEVICE PASSPORT',
      model: 'iPhone 14',
      spec: '128 GB · Blue · Grade A',
      imeiMasked: 'IMEI: 35•••••••••1409',
      statusBadge: 'Dispatched',
      metrics: {
        hardwareLabel: 'Hardware QC',
        hardwareValue: '37/37',
        gradeLabel: 'Cosmetic Grade',
        gradeValue: 'A',
        batteryLabel: 'Battery Health',
        batteryValue: '96%',
      },
      timelineEyebrow: 'IMEI TRACEABILITY / LIFECYCLE LOG',
      events: [
        {
          time: '09:12',
          title: 'Activation & Hardware Profile',
          detail: 'Captured model, storage, color, IMEI, and serial number',
          system: 'Giggle Desktop',
        },
        {
          time: '09:26',
          title: 'Functional Diagnostics Passed',
          detail: '37 hardware checks passed with cosmetic grading recorded',
          system: 'Giggle Check',
        },
        {
          time: '10:05',
          title: 'Inbound Intake & Labeling',
          detail: 'Linked to PO-•••• and printed dual-barcode thermal label',
          system: 'Desktop + ERP',
        },
        {
          time: '10:48',
          title: 'QC Sorting & Putaway',
          detail: 'Grade A · Receiving Zone → Sellable Bin A-03',
          system: 'Giggle PDA',
        },
        {
          time: '14:32',
          title: 'Bin Transfer',
          detail: 'Sellable Bin A-03 → Dispatch Staging',
          system: 'Giggle PDA',
        },
        {
          time: '16:08',
          title: 'Packing Verification & Dispatch',
          detail: 'Matched to SO-•••• · Carton #02',
          system: 'PDA + ERP',
        },
      ],
      disclaimer: 'Anonymized sample profile for demonstration purposes.',
    },
    reportStrip: {
      title: 'Device quality, backed by evidence.',
      subtitle: 'Enter a device IMEI to view its GiggleTech hardware & cosmetic inspection report.',
      placeholder: 'Enter 15-digit IMEI',
      button: 'Look Up Report',
    },
    closingCta: {
      eyebrow: 'GET STARTED',
      title: 'Get started with Giggle.',
      subtitle: 'Download Desktop and iOS tools for free, or explore our manuals and developer API.',
      downloadsBtn: 'Go to Downloads',
      docsBtn: 'Read Docs',
      apiBtn: 'Developer API',
    },
    downloadsGroups: {
      publicBadge: 'Free Public Tools',
      internalBadge: 'Enterprise Internal · Team Account Required',
    },
    detailPages: {
      backToOverview: 'Back to Overview',
      desktopEyebrow: 'GIGGLE DESKTOP',
      desktopTitle: 'Desktop tools built for high-volume device benches.',
      desktopSubtitle:
        'No sign-in required. Bulk iPhone activation with Excel archiving, instant USB hardware readout, and automated thermal label printing.',
      checkEyebrow: 'GIGGLE CHECK · iOS',
      checkTitle: '43-point standardized mobile inspection.',
      checkSubtitle:
        '37 hardware diagnostics plus 6 cosmetic and grading evaluations, each linked to clear pass/fail criteria.',
      lifecycleEyebrow: 'INSIDE GIGGLETECH',
      lifecycleTitle: 'Full-Lifecycle Device Operations at GiggleTech.',
      lifecycleSubtitle:
        'Dual procurement tracks converging into one unified IMEI traceability system across our in-house ERP and PDA.',
    },
  },

  ja: {
    nav: {
      lifecycle: '内部管理',
      desktop: 'デスクトップ',
      check: '端末検査',
    },
    pageTitles: {
      desktop: 'Giggle Desktop — GiggleTech',
      check: 'Giggle Check 端末検査 — GiggleTech',
      lifecycle: '内部管理とライフサイクル追跡 — GiggleTech',
    },
    hero: {
      eyebrow: 'TOOLS BUILT FOR REAL WORK',
      titleLine1: 'iPhoneを一括アクティベートし、ラベルを自動印刷。',
      titleLine2: '端末業務のワークフローを、よりスマートに。',
      subtitle:
        '複数台iPhoneの一括アクティベーション、USB経由のハードウェア情報取得、サーマルラベル印刷、43項目の専門検査まで。現場の運用スピードと精度を高めます。',
      downloadDesktop: 'デスクトップ版を入手',
      exploreCheck: '端末検査を見る',
      tags: ['一括アクティベーション', '自動アーカイブ', 'ラベル自動印刷', '43項目検査'],
      desktopBadge: 'Giggle Desktop · macOS & Windows',
      desktopCaption:
        '「自動アクティベーション」を有効にすれば手動操作不要。USB接続を検知すると自動でアクティベーションを開始し、最大8台同時処理に対応します。',
      labelBadge: 'サーマルラベル出力',
      iosBadge: 'Giggle Check · iOS',
      excelBadge: '19列 Excel 自動記録',
    },
    productsSection: {
      eyebrow: '01 / PRODUCTS',
      title: '現場の生産性を高める、2つの専用ツール。',
    },
    desktopBento: {
      eyebrow: 'GIGGLE DESKTOP',
      title: 'ケーブルを繋ぐだけ。あとはGiggleにお任せ。',
      subtitle: 'アカウント不要で、そのまま端末作業デスクに導入できます。',
      batchActivate: {
        title: '一括アクティベーション',
        description:
          '「自動アクティベーション」を有効にすれば手動操作は不要。USB接続を検知した瞬間に自動でアクティベーションを開始し、最大8台まで同時処理・日付とバッチ別に自動記録します。',
        pill: '日付・バッチ別に自動記録',
      },
      usbReadout: {
        title: 'USB読み取り',
        description: '接続するだけで主要ハードウェアとバッテリー情報を瞬時に取得。手入力は不要です。',
        pill: '接続即読み取り',
        fields: ['IMEI', 'シリアル番号', 'モデル', '容量', 'カラー', 'バッテリー最大容量'],
      },
      excelArchive: {
        title: 'アクティベーション自動 Excel 記録',
        number: '19',
        unit: '項目をアクティベーション時に自動保存',
        detail:
          '一括アクティベーション時に日付・バッチ別で .xlsx へ自動保存。IMEI、SN、バッテリー最大容量、充放電回数、地域コード、JSON を収録。',
      },
      labelPrinting: {
        title: 'サーマルラベル自動印刷',
        description: 'USB直読印刷またはExcel一括インポートに対応。テンプレートも自由にカスタマイズ可能です。',
        cta: 'ラベル印刷の詳細を見る',
      },
      exploreAllCta: 'デスクトップ機能一覧を見る',
      manualCta: 'マニュアル',
    },
    checkCompact: {
      eyebrow: 'GIGGLE CHECK',
      title: '単なる動作確認にとどまらない、再現性のある品質判定。',
      statNumber: '43',
      statUnit: '項目',
      statBreakdown: '37項目のハードウェア検査 + 6項目の外観・グレード判定',
      expandChecklist: '43項目の検査リストをすべて表示',
      collapseChecklist: '検査リストを折りたたむ',
      exploreDetailCta: '端末検査の詳細を見る',
    },
    manifesto: {
      eyebrow: 'BUILT FROM EXPERIENCE',
      title: '実務から生まれ、現場の課題に応える。',
      body: '私たちはツールを開発するだけでなく、自社の実務で毎日運用しています。1台ごとの処理から出荷まで、自社開発ソフトウェアで効率と品質管理を徹底しています。',
    },
    insideGiggleTech: {
      eyebrow: '02 / INSIDE GIGGLETECH',
      titleLine1: '調達から出荷まで。',
      titleLine2: 'すべての端末に、確かな履歴を。',
      subtitle: '自社開発のERP・Desktop・PDA・iOS検査基盤が、IMEIを軸に端末ライフサイクルを一貫管理します。',
      pathA: {
        tag: 'PATH A',
        title: '市場調達',
        flow: '現地アクティベート → iOS検査 → 入庫',
      },
      pathB: {
        tag: 'PATH B',
        title: '入札調達',
        flow: '一括入庫 → 検品数量確認 → アクティベート',
      },
      unified: {
        eyebrow: 'UNIFIED DEVICE IDENTITY',
        title: 'IMEI · 1台1コード管理',
      },
      stages: [
        { step: '01', title: '仕入入庫', sub: '伝票照合' },
        { step: '02', title: '検査・棚入れ', sub: '品質判定' },
        { step: '03', title: 'ロケーション移動', sub: '移動履歴記録' },
        { step: '04', title: '梱包・出荷', sub: '注文照合' },
      ],
      capabilities: [
        {
          id: 'procurement',
          title: '根拠ある調達',
          description: '発注書と紐付け、IMEIを1台ずつ読み取り入荷数量を照合。',
        },
        {
          id: 'quality',
          title: '標準化された品質',
          description: '機能検査・外観グレード・異常項目を端末ごとに独立記録。',
        },
        {
          id: 'location',
          title: '正確な在庫位置',
          description: '倉庫内のあらゆる物理移動をPDAスキャンで即時登録。',
        },
        {
          id: 'delivery',
          title: '確実な出荷照合',
          description: '箱単位でスキャンし、SKU・グレード・受注内容と1台ずつ照合。',
        },
      ],
      pillars: [
        { title: '1台1コード', sub: '独立したIMEI台帳' },
        { title: '全工程記録', sub: 'すべての棚移動を追跡' },
        { title: '1台単位照合', sub: '梱包と受注の完全一致' },
      ],
      detailCta: '内部管理体制を詳しく見る',
    },
    devicePassport: {
      eyebrow: 'DEVICE PASSPORT / 端末デジタルパスポート',
      model: 'iPhone 14',
      spec: '128 GB · Blue · Grade A',
      imeiMasked: 'IMEI: 35•••••••••1409',
      statusBadge: '出荷済',
      metrics: {
        hardwareLabel: 'ハードウェア検査',
        hardwareValue: '37/37',
        gradeLabel: '外観グレード',
        gradeValue: 'A',
        batteryLabel: 'バッテリー',
        batteryValue: '96%',
      },
      timelineEyebrow: 'IMEI TRACEABILITY / ライフサイクル記録',
      events: [
        {
          time: '09:12',
          title: 'アクティベート・ハードウェア登録',
          detail: 'モデル・容量・カラー・IMEI・シリアル番号を取得',
          system: 'Giggle Desktop',
        },
        {
          time: '09:26',
          title: '機能検査完了',
          detail: '37項目のハードウェア検査合格、外観グレード確定',
          system: 'Giggle Check',
        },
        {
          time: '10:05',
          title: '仕入入庫・ラベル貼付',
          detail: '発注書 PO-•••• 紐付け、デュアルバーコード印刷',
          system: 'Desktop + ERP',
        },
        {
          time: '10:48',
          title: '等級仕分け・棚入れ',
          detail: 'Grade A · 入荷エリア → 販売棚 A-03',
          system: 'Giggle PDA',
        },
        {
          time: '14:32',
          title: 'ロケーション移動',
          detail: '販売棚 A-03 → 出荷待機エリア',
          system: 'Giggle PDA',
        },
        {
          time: '16:08',
          title: '梱包照合・出荷完了',
          detail: '受注 SO-•••• 照合 · カートン 02',
          system: 'PDA + ERP',
        },
      ],
      disclaimer: '匿名化されたデモデータです。実際の取引記録ではありません。',
    },
    reportStrip: {
      title: '端末品質を、根拠あるレポートで。',
      subtitle: 'IMEIを入力して、GiggleTechのハードウェア検査および外観グレードレポートを照会できます。',
      placeholder: '15桁のIMEIを入力',
      button: 'レポート照会',
    },
    closingCta: {
      eyebrow: 'GET STARTED',
      title: 'Giggleを始めましょう。',
      subtitle: 'デスクトップツールとiOS検査アプリを無料で入手。マニュアルやAPIドキュメントも完備。',
      downloadsBtn: 'ダウンロードへ',
      docsBtn: 'ドキュメント',
      apiBtn: '開発者 API',
    },
    downloadsGroups: {
      publicBadge: '無料公開ツール',
      internalBadge: '社内業務専用 · チームアカウント必須',
    },
    detailPages: {
      backToOverview: 'トップ概要へ戻る',
      desktopEyebrow: 'GIGGLE DESKTOP',
      desktopTitle: '端末処理の現場を支えるデスクトップツール。',
      desktopSubtitle: 'ログイン不要で、一括アクティベート、USB読み取り、熱転写ラベル一括印刷に対応。',
      checkEyebrow: 'GIGGLE CHECK · iOS',
      checkTitle: '43項目の標準化された端末検査。',
      checkSubtitle: '37項目のハードウェア検査と6項目の外観・グレード評価を明確な基準で実施。',
      lifecycleEyebrow: 'INSIDE GIGGLETECH',
      lifecycleTitle: 'GiggleTech 内部ライフサイクル管理体制。',
      lifecycleSubtitle: '2つの調達ルートを統一IMEI台帳に集約し、自社ERPとPDAで入庫から出荷まで徹底管理。',
    },
  },

  es: {
    nav: {
      lifecycle: 'Operaciones',
      desktop: 'Escritorio',
      check: 'Giggle Check',
    },
    pageTitles: {
      desktop: 'Giggle Desktop — GiggleTech',
      check: 'Giggle Check — GiggleTech',
      lifecycle: 'Control Interno y Trazabilidad — GiggleTech',
    },
    hero: {
      eyebrow: 'TOOLS BUILT FOR REAL WORK',
      titleLine1: 'Activa iPhones en lote e imprime etiquetas automáticamente.',
      titleLine2: 'Flujos más inteligentes para operar con dispositivos.',
      subtitle:
        'Desde la activación simultánea de varios iPhones y lectura de hardware por USB hasta la impresión térmica de etiquetas e inspección profesional de 43 puntos, pensado para equipos de alto volumen.',
      downloadDesktop: 'Descargar Desktop',
      exploreCheck: 'Explorar Giggle Check',
      tags: ['Activación en lote', 'Archivo automático', 'Etiquetado térmico', '43 pruebas QC'],
      desktopBadge: 'Giggle Desktop · macOS & Windows',
      desktopCaption:
        'Activa el modo automático para trabajar sin clics manuales: al detectar cada iPhone por USB, la activación comienza al instante (hasta 8 equipos en paralelo).',
      labelBadge: 'Etiqueta térmica directa',
      iosBadge: 'Giggle Check · iOS',
      excelBadge: 'Archivo Excel de 19 columnas',
    },
    productsSection: {
      eyebrow: '01 / PRODUCTS',
      title: 'Dos herramientas diseñadas para trabajar a gran velocidad.',
    },
    desktopBento: {
      eyebrow: 'GIGGLE DESKTOP',
      title: 'Conecta el cable. Giggle hace el resto.',
      subtitle: 'Sin inicio de sesión. Listo para cualquier mesa de trabajo.',
      batchActivate: {
        title: 'Activación en lote',
        description:
          'Activa el modo de activación automática para trabajar sin intervención manual: en cuanto se detecta un iPhone por USB, la activación comienza al instante. Procesa hasta 8 dispositivos a la vez y archiva cada lote por fecha.',
        pill: 'Registro automático por fecha y lote',
      },
      usbReadout: {
        title: 'Lectura USB',
        description: 'Lee al instante hardware y salud de batería sin captura manual.',
        pill: 'Conectar y leer',
        fields: ['IMEI', 'Serie SN', 'Modelo', 'Capacidad', 'Color', 'Batería'],
      },
      excelArchive: {
        title: 'Archivo Excel automático',
        number: '19',
        unit: 'campos guardados al activar',
        detail:
          'Se guarda automáticamente en .xlsx por fecha y lote durante la activación: incluye IMEI, SN, salud de batería, ciclos, región y respaldo JSON.',
      },
      labelPrinting: {
        title: 'Impresión automática de etiquetas',
        description: 'Imprime directo por USB o importa hojas Excel en lote con plantillas personalizadas.',
        cta: 'Ver impresión de etiquetas',
      },
      exploreAllCta: 'Ver todas las funciones de Desktop',
      manualCta: 'Manual de uso',
    },
    checkCompact: {
      eyebrow: 'GIGGLE CHECK',
      title: 'Más allá de una prueba: evaluación de calidad estandarizada.',
      statNumber: '43',
      statUnit: 'puntos',
      statBreakdown: '37 pruebas de hardware + 6 evaluaciones estéticas y grado',
      expandChecklist: 'Ver lista completa de 43 pruebas',
      collapseChecklist: 'Ocultar lista completa',
      exploreDetailCta: 'Ver detalles de Giggle Check',
    },
    manifesto: {
      eyebrow: 'BUILT FROM EXPERIENCE',
      title: 'Nacido de la operación real, para necesidades reales.',
      body: 'No solo creamos herramientas: operamos nuestro propio negocio con ellas. Desde cada equipo procesado hasta cada envío, nuestro software convierte eficiencia y calidad en rutina diaria.',
    },
    insideGiggleTech: {
      eyebrow: '02 / INSIDE GIGGLETECH',
      titleLine1: 'De la compra a la entrega.',
      titleLine2: 'Cada equipo, totalmente trazable.',
      subtitle: 'Nuestro ERP, Desktop, PDA e inspección iOS conectan todo el ciclo de vida del equipo mediante su IMEI.',
      pathA: {
        tag: 'PATH A',
        title: 'Compra en mercado',
        flow: 'Activación in situ → QC iOS → Almacén',
      },
      pathB: {
        tag: 'PATH B',
        title: 'Compra por licitación',
        flow: 'Llegada en lote → Conteo → Activación',
      },
      unified: {
        eyebrow: 'UNIFIED DEVICE IDENTITY',
        title: 'IMEI · Identidad única por equipo',
      },
      stages: [
        { step: '01', title: 'Entrada', sub: 'Validación PO' },
        { step: '02', title: 'QC y ubicación', sub: 'Grado verificado' },
        { step: '03', title: 'Traslado', sub: 'Historial exacto' },
        { step: '04', title: 'Empaque y salida', sub: 'Cruce con pedido' },
      ],
      capabilities: [
        {
          id: 'procurement',
          title: 'Compra verificada',
          description: 'Asociada a órdenes de compra, leyendo cada IMEI y validando cantidades.',
        },
        {
          id: 'quality',
          title: 'Calidad estandarizada',
          description: 'Pruebas funcionales, grado estético y hallazgos guardados por unidad.',
        },
        {
          id: 'location',
          title: 'Ubicación exacta',
          description: 'Cada movimiento físico dentro del almacén se escanea en PDA.',
        },
        {
          id: 'delivery',
          title: 'Entrega verificada',
          description: 'Escaneo por caja verificando SKU, grado y orden de venta antes del envío.',
        },
      ],
      pillars: [
        { title: 'Un equipo, un IMEI', sub: 'Expediente individual' },
        { title: 'Trazabilidad total', sub: 'Cada cambio de ubicación' },
        { title: 'Verificación unitaria', sub: 'Caja alineada al pedido' },
      ],
      detailCta: 'Conocer nuestro sistema de control interno',
    },
    devicePassport: {
      eyebrow: 'DEVICE PASSPORT / PASAPORTE DIGITAL',
      model: 'iPhone 14',
      spec: '128 GB · Blue · Grade A',
      imeiMasked: 'IMEI: 35•••••••••1409',
      statusBadge: 'Enviado',
      metrics: {
        hardwareLabel: 'Hardware QC',
        hardwareValue: '37/37',
        gradeLabel: 'Grado estético',
        gradeValue: 'A',
        batteryLabel: 'Batería',
        batteryValue: '96%',
      },
      timelineEyebrow: 'IMEI TRACEABILITY / REGISTRO DEL CICLO',
      events: [
        {
          time: '09:12',
          title: 'Activación y perfil de hardware',
          detail: 'Lectura de modelo, capacidad, color, IMEI y serie',
          system: 'Giggle Desktop',
        },
        {
          time: '09:26',
          title: 'Inspección funcional completada',
          detail: '37 pruebas de hardware aprobadas y grado estético asignado',
          system: 'Giggle Check',
        },
        {
          time: '10:05',
          title: 'Entrada y etiquetado',
          detail: 'Vinculado a PO-•••• con etiqueta térmica de doble código',
          system: 'Desktop + ERP',
        },
        {
          time: '10:48',
          title: 'Clasificación QC y ubicación',
          detail: 'Grade A · Recepción → Zona vendible A-03',
          system: 'Giggle PDA',
        },
        {
          time: '14:32',
          title: 'Movimiento de ubicación',
          detail: 'Zona vendible A-03 → Zona de despacho',
          system: 'Giggle PDA',
        },
        {
          time: '16:08',
          title: 'Empaque verificado y salida',
          detail: 'Vinculado a SO-•••• · Caja 02',
          system: 'PDA + ERP',
        },
      ],
      disclaimer: 'Registro de demostración anonimizado, no corresponde a un equipo real.',
    },
    reportStrip: {
      title: 'Calidad verificable al instante.',
      subtitle: 'Ingresa el IMEI del equipo para consultar su informe completo de inspección GiggleTech.',
      placeholder: 'Ingresa el IMEI de 15 dígitos',
      button: 'Consultar informe',
    },
    closingCta: {
      eyebrow: 'GET STARTED',
      title: 'Empieza con Giggle.',
      subtitle: 'Descarga gratis Desktop e iOS, o revisa la documentación y la API para desarrolladores.',
      downloadsBtn: 'Ir a Descargas',
      docsBtn: 'Documentación',
      apiBtn: 'API Desarrolladores',
    },
    downloadsGroups: {
      publicBadge: 'Herramientas públicas gratuitas',
      internalBadge: 'Terminal interno · Requiere cuenta de equipo',
    },
    detailPages: {
      backToOverview: 'Volver al resumen',
      desktopEyebrow: 'GIGGLE DESKTOP',
      desktopTitle: 'Herramientas de escritorio para mesas técnicas.',
      desktopSubtitle: 'Sin inicio de sesión: activación masiva, lectura USB e impresión térmica de etiquetas.',
      checkEyebrow: 'GIGGLE CHECK · iOS',
      checkTitle: 'Inspección móvil estandarizada de 43 puntos.',
      checkSubtitle: '37 pruebas de hardware y 6 evaluaciones estéticas con criterios documentados.',
      lifecycleEyebrow: 'INSIDE GIGGLETECH',
      lifecycleTitle: 'Sistema interno de ciclo de vida GiggleTech.',
      lifecycleSubtitle: 'Dos rutas de compra unificadas por IMEI mediante nuestro ERP y PDA propios.',
    },
  },

  fr: {
    nav: {
      lifecycle: 'Opérations',
      desktop: 'Desktop',
      check: 'Giggle Check',
    },
    pageTitles: {
      desktop: 'Giggle Desktop — GiggleTech',
      check: 'Giggle Check — GiggleTech',
      lifecycle: 'Contrôle interne et traçabilité — GiggleTech',
    },
    hero: {
      eyebrow: 'TOOLS BUILT FOR REAL WORK',
      titleLine1: 'Activez vos iPhone en lot et imprimez vos étiquettes automatiquement.',
      titleLine2: 'Des workflows plus fluides pour vos opérations matérielles.',
      subtitle:
        'De l’activation simultanée d’iPhone et la lecture matérielle USB à l’impression thermique d’étiquettes et l’inspection en 43 points — conçu pour les équipes traitant des volumes au quotidien.',
      downloadDesktop: 'Télécharger Desktop',
      exploreCheck: 'Découvrir Giggle Check',
      tags: ['Activation en lot', 'Archivage auto', 'Étiquetage thermique', '43 points QC'],
      desktopBadge: 'Giggle Desktop · macOS & Windows',
      desktopCaption:
        'Activez l’option automatique pour un flux mains libres : l’activation se lance dès la détection USB, jusqu’à 8 appareils simultanément.',
      labelBadge: 'Étiquette thermique directe',
      iosBadge: 'Giggle Check · iOS',
      excelBadge: 'Archive Excel 19 colonnes',
    },
    productsSection: {
      eyebrow: '01 / PRODUCTS',
      title: 'Deux outils dédiés, conçus pour la cadence.',
    },
    desktopBento: {
      eyebrow: 'GIGGLE DESKTOP',
      title: 'Branchez le câble. Giggle s’occupe du reste.',
      subtitle: 'Sans connexion requise. Prêt pour votre poste technique.',
      batchActivate: {
        title: 'Activation en lot',
        description:
          'Activez l’option d’activation automatique pour un fonctionnement mains libres : dès qu’un iPhone est détecté en USB, l’activation se lance instantanément. Traitez jusqu’à 8 appareils en parallèle et archivez chaque lot par date.',
        pill: 'Archivage auto par date et lot',
      },
      usbReadout: {
        title: 'Lecture USB',
        description: 'Lecture instantanée du matériel et de la batterie sans saisie manuelle.',
        pill: 'Brancher et lire',
        fields: ['IMEI', 'N° de série', 'Modèle', 'Capacité', 'Couleur', 'Batterie'],
      },
      excelArchive: {
        title: 'Archivage Excel automatique',
        number: '19',
        unit: 'champs enregistrés à l’activation',
        detail:
          'Enregistré automatiquement en .xlsx par date et lot lors de l’activation : IMEI, SN, état batterie, cycles, région et instantané JSON.',
      },
      labelPrinting: {
        title: 'Impression automatique d’étiquettes',
        description: 'Impression directe depuis l’USB ou import Excel groupé avec modèles personnalisables.',
        cta: 'Découvrir l’étiquetage',
      },
      exploreAllCta: 'Voir toutes les fonctions Desktop',
      manualCta: 'Manuel',
    },
    checkCompact: {
      eyebrow: 'GIGGLE CHECK',
      title: 'Bien plus que des tests : une évaluation qualité fiable et homogène.',
      statNumber: '43',
      statUnit: 'points',
      statBreakdown: '37 tests matériels + 6 contrôles esthétiques et grade',
      expandChecklist: 'Afficher les 43 points de contrôle',
      collapseChecklist: 'Masquer la liste complète',
      exploreDetailCta: 'Découvrir Giggle Check',
    },
    manifesto: {
      eyebrow: 'BUILT FROM EXPERIENCE',
      title: 'Né du terrain, pensé pour le terrain.',
      body: 'Nous ne faisons pas que concevoir des outils : nous pilotons notre propre activité avec eux. De la prise en charge à l’expédition, nos logiciels ancrent efficacité et qualité au quotidien.',
    },
    insideGiggleTech: {
      eyebrow: '02 / INSIDE GIGGLETECH',
      titleLine1: 'De l’achat à la livraison.',
      titleLine2: 'Chaque appareil reste traçable.',
      subtitle: 'Nos outils ERP, Desktop, PDA et iOS relient chaque étape du cycle de vie via l’IMEI unique.',
      pathA: {
        tag: 'PATH A',
        title: 'Achat marché',
        flow: 'Activation sur site → QC iOS → Entrepôt',
      },
      pathB: {
        tag: 'PATH B',
        title: 'Achat appel d’offres',
        flow: 'Réception lot → Comptage → Activation',
      },
      unified: {
        eyebrow: 'UNIFIED DEVICE IDENTITY',
        title: 'IMEI · Un appareil, un dossier',
      },
      stages: [
        { step: '01', title: 'Réception', sub: 'Contrôle PO' },
        { step: '02', title: 'QC & mise en stock', sub: 'Grade validé' },
        { step: '03', title: 'Transfert', sub: 'Position tracée' },
        { step: '04', title: 'Colisage & sortie', sub: 'Accord commande' },
      ],
      capabilities: [
        {
          id: 'procurement',
          title: 'Achats vérifiés',
          description: 'Liés aux bons de commande avec lecture IMEI et contrôle des quantités.',
        },
        {
          id: 'quality',
          title: 'Qualité normée',
          description: 'Diagnostics fonctionnels, grade esthétique et anomalies enregistrés par unité.',
        },
        {
          id: 'location',
          title: 'Stock localisé',
          description: 'Chaque déplacement physique en entrepôt est scanné par PDA.',
        },
        {
          id: 'delivery',
          title: 'Expédition contrôlée',
          description: 'Scan par carton vérifiant SKU, grade et commande avant départ.',
        },
      ],
      pillars: [
        { title: 'Identité unique', sub: 'Fiche IMEI individuelle' },
        { title: 'Traçabilité continue', sub: 'Chaque mouvement enregistré' },
        { title: 'Contrôle unitaire', sub: 'Colis conforme à la commande' },
      ],
      detailCta: 'Découvrir notre contrôle interne',
    },
    devicePassport: {
      eyebrow: 'DEVICE PASSPORT / PASSEPORT NUMÉRIQUE',
      model: 'iPhone 14',
      spec: '128 GB · Blue · Grade A',
      imeiMasked: 'IMEI: 35•••••••••1409',
      statusBadge: 'Expédié',
      metrics: {
        hardwareLabel: 'Tests matériels',
        hardwareValue: '37/37',
        gradeLabel: 'Grade esthétique',
        gradeValue: 'A',
        batteryLabel: 'Batterie',
        batteryValue: '96%',
      },
      timelineEyebrow: 'IMEI TRACEABILITY / HISTORIQUE',
      events: [
        {
          time: '09:12',
          title: 'Activation et fiche matérielle',
          detail: 'Lecture modèle, capacité, couleur, IMEI et numéro de série',
          system: 'Giggle Desktop',
        },
        {
          time: '09:26',
          title: 'Inspection fonctionnelle validée',
          detail: '37 tests matériels réussis et grade esthétique attribué',
          system: 'Giggle Check',
        },
        {
          time: '10:05',
          title: 'Entrée en stock et étiquetage',
          detail: 'Lié à PO-•••• avec étiquette thermique double code-barres',
          system: 'Desktop + ERP',
        },
        {
          time: '10:48',
          title: 'Tri QC et mise en rayon',
          detail: 'Grade A · Réception → Zone vendable A-03',
          system: 'Giggle PDA',
        },
        {
          time: '14:32',
          title: 'Transfert d’emplacement',
          detail: 'Zone vendable A-03 → Zone expédition',
          system: 'Giggle PDA',
        },
        {
          time: '16:08',
          title: 'Contrôle colisage et sortie',
          detail: 'Associé à SO-•••• · Carton 02',
          system: 'PDA + ERP',
        },
      ],
      disclaimer: 'Fiche de démonstration anonymisée, non issue d’une opération réelle.',
    },
    reportStrip: {
      title: 'La qualité, preuve à l’appui.',
      subtitle: 'Saisissez un IMEI pour consulter le rapport d’inspection GiggleTech.',
      placeholder: 'Saisir l’IMEI à 15 chiffres',
      button: 'Consulter le rapport',
    },
    closingCta: {
      eyebrow: 'GET STARTED',
      title: 'Commencer avec Giggle.',
      subtitle: 'Téléchargez gratuitement Desktop et iOS, ou consultez les manuels et l’API.',
      downloadsBtn: 'Téléchargements',
      docsBtn: 'Documentation',
      apiBtn: 'API Développeurs',
    },
    downloadsGroups: {
      publicBadge: 'Outils publics gratuits',
      internalBadge: 'Terminal interne · Compte équipe requis',
    },
    detailPages: {
      backToOverview: 'Retour à l’aperçu',
      desktopEyebrow: 'GIGGLE DESKTOP',
      desktopTitle: 'Des outils bureau conçus pour les postes techniques.',
      desktopSubtitle: 'Sans compte requis : activation groupée, lecture USB et impression thermique.',
      checkEyebrow: 'GIGGLE CHECK · iOS',
      checkTitle: 'Inspection mobile standardisée en 43 points.',
      checkSubtitle: '37 tests matériels et 6 évaluations esthétiques avec critères documentés.',
      lifecycleEyebrow: 'INSIDE GIGGLETECH',
      lifecycleTitle: 'Gestion interne du cycle de vie GiggleTech.',
      lifecycleSubtitle: 'Deux flux d’achat unifiés par IMEI via nos outils ERP et PDA internes.',
    },
  },

  it: {
    nav: {
      lifecycle: 'Operazioni',
      desktop: 'Desktop',
      check: 'Giggle Check',
    },
    pageTitles: {
      desktop: 'Giggle Desktop — GiggleTech',
      check: 'Giggle Check — GiggleTech',
      lifecycle: 'Controllo interno e tracciabilità — GiggleTech',
    },
    hero: {
      eyebrow: 'TOOLS BUILT FOR REAL WORK',
      titleLine1: 'Attiva gli iPhone in blocco e stampa le etichette in automatico.',
      titleLine2: 'Flussi di lavoro più intelligenti per gestire i dispositivi.',
      subtitle:
        'Dall’attivazione multi-dispositivo e lettura hardware via USB alla stampa termica di etichette e ispezione in 43 punti: progettato per team che lavorano ogni giorno su grandi volumi.',
      downloadDesktop: 'Scarica Desktop',
      exploreCheck: 'Esplora Giggle Check',
      tags: ['Attivazione in blocco', 'Archivio auto', 'Etichette termiche', '43 test QC'],
      desktopBadge: 'Giggle Desktop · macOS & Windows',
      desktopCaption:
        'Attiva la modalità automatica per lavorare senza clic manuali: l’attivazione parte subito al rilevamento USB, fino a 8 dispositivi contemporaneamente.',
      labelBadge: 'Etichetta termica diretta',
      iosBadge: 'Giggle Check · iOS',
      excelBadge: 'Archivio Excel 19 colonne',
    },
    productsSection: {
      eyebrow: '01 / PRODUCTS',
      title: 'Due strumenti dedicati, progettati per la massima velocità.',
    },
    desktopBento: {
      eyebrow: 'GIGGLE DESKTOP',
      title: 'Collega il cavo. Al resto pensa Giggle.',
      subtitle: 'Senza login. Pronto subito per il banco tecnico.',
      batchActivate: {
        title: 'Attivazione in blocco',
        description:
          'Attiva la modalità automatica per lavorare senza clic manuali: appena un iPhone viene rilevato via USB, l’attivazione parte all’istante. Elabora fino a 8 dispositivi in parallelo e archivia ogni lotto per data.',
        pill: 'Registro automatico per data e lotto',
      },
      usbReadout: {
        title: 'Lettura USB',
        description: 'Lettura istantanea di hardware e batteria senza inserimento manuale.',
        pill: 'Collega e leggi',
        fields: ['IMEI', 'Seriale SN', 'Modello', 'Capacità', 'Colore', 'Batteria'],
      },
      excelArchive: {
        title: 'Archivio Excel automatico',
        number: '19',
        unit: 'campi salvati in attivazione',
        detail:
          'Salvato automaticamente in .xlsx per data e lotto durante l’attivazione: include IMEI, SN, stato batteria, cicli, regione e snapshot JSON.',
      },
      labelPrinting: {
        title: 'Stampa automatica di etichette',
        description: 'Stampa diretta via USB o importa file Excel con modelli termici personalizzati.',
        cta: 'Scopri la stampa etichette',
      },
      exploreAllCta: 'Scopri tutte le funzioni Desktop',
      manualCta: 'Manuale',
    },
    checkCompact: {
      eyebrow: 'GIGGLE CHECK',
      title: 'Molto più di un semplice test: valutazione qualità standardizzata.',
      statNumber: '43',
      statUnit: 'punti',
      statBreakdown: '37 test hardware + 6 controlli estetici e grado',
      expandChecklist: 'Espandi la lista completa dei 43 controlli',
      collapseChecklist: 'Comprimi la lista completa',
      exploreDetailCta: 'Dettagli Giggle Check',
    },
    manifesto: {
      eyebrow: 'BUILT FROM EXPERIENCE',
      title: 'Nato dal lavoro reale, per esigenze reali.',
      body: 'Non sviluppiamo solo software: gestiamo la nostra attività con questi strumenti ogni giorno, trasformando efficienza e controllo qualità in standard operativi.',
    },
    insideGiggleTech: {
      eyebrow: '02 / INSIDE GIGGLETECH',
      titleLine1: 'Dall’acquisto alla consegna.',
      titleLine2: 'Ogni dispositivo lascia traccia.',
      subtitle: 'I nostri sistemi ERP, Desktop, PDA e iOS collegano ogni fase del ciclo di vita tramite IMEI.',
      pathA: {
        tag: 'PATH A',
        title: 'Acquisto sul mercato',
        flow: 'Attivazione sul posto → QC iOS → Magazzino',
      },
      pathB: {
        tag: 'PATH B',
        title: 'Acquisto in gara',
        flow: 'Arrivo lotto → Conteggio → Attivazione',
      },
      unified: {
        eyebrow: 'UNIFIED DEVICE IDENTITY',
        title: 'IMEI · Un dispositivo, una scheda',
      },
      stages: [
        { step: '01', title: 'Ingresso', sub: 'Verifica PO' },
        { step: '02', title: 'QC e scaffale', sub: 'Grado verificato' },
        { step: '03', title: 'Spostamento', sub: 'Posizione tracciata' },
        { step: '04', title: 'Imballo e uscita', sub: 'Verifica ordine' },
      ],
      capabilities: [
        {
          id: 'procurement',
          title: 'Acquisti verificati',
          description: 'Collegati agli ordini di acquisto con lettura IMEI e controllo quantità.',
        },
        {
          id: 'quality',
          title: 'Qualità standardizzata',
          description: 'Test funzionali, grado estetico e anomalie registrati per singola unità.',
        },
        {
          id: 'location',
          title: 'Posizione precisa',
          description: 'Ogni spostamento fisico in magazzino è scansionato con PDA.',
        },
        {
          id: 'delivery',
          title: 'Consegna verificata',
          description: 'Scansione per collo verificando SKU, grado e ordine prima della spedizione.',
        },
      ],
      pillars: [
        { title: 'Identità univoca', sub: 'Profilo IMEI dedicato' },
        { title: 'Tracciabilità totale', sub: 'Ogni spostamento registrato' },
        { title: 'Verifica per unità', sub: 'Collo allineato all’ordine' },
      ],
      detailCta: 'Scopri il nostro controllo interno',
    },
    devicePassport: {
      eyebrow: 'DEVICE PASSPORT / PASSAPORTO DIGITALE',
      model: 'iPhone 14',
      spec: '128 GB · Blue · Grade A',
      imeiMasked: 'IMEI: 35•••••••••1409',
      statusBadge: 'Spedito',
      metrics: {
        hardwareLabel: 'Test hardware',
        hardwareValue: '37/37',
        gradeLabel: 'Grado estetico',
        gradeValue: 'A',
        batteryLabel: 'Batteria',
        batteryValue: '96%',
      },
      timelineEyebrow: 'IMEI TRACEABILITY / CRONOLOGIA',
      events: [
        {
          time: '09:12',
          title: 'Attivazione e scheda hardware',
          detail: 'Acquisizione modello, capacità, colore, IMEI e seriale',
          system: 'Giggle Desktop',
        },
        {
          time: '09:26',
          title: 'Ispezione funzionale completata',
          detail: '37 test hardware superati e grado estetico assegnato',
          system: 'Giggle Check',
        },
        {
          time: '10:05',
          title: 'Ingresso e stampa etichetta',
          detail: 'Associato a PO-•••• con etichetta termica a doppio codice',
          system: 'Desktop + ERP',
        },
        {
          time: '10:48',
          title: 'Smistamento QC e scaffalatura',
          detail: 'Grade A · Ricezione → Area vendibile A-03',
          system: 'Giggle PDA',
        },
        {
          time: '14:32',
          title: 'Cambio posizione',
          detail: 'Area vendibile A-03 → Area spedizioni',
          system: 'Giggle PDA',
        },
        {
          time: '16:08',
          title: 'Verifica imballo e uscita',
          detail: 'Associato a SO-•••• · Collo 02',
          system: 'PDA + ERP',
        },
      ],
      disclaimer: 'Scheda dimostrativa anonimizzata, non riferita a un dispositivo reale.',
    },
    reportStrip: {
      title: 'Qualità verificabile, sempre.',
      subtitle: 'Inserisci l’IMEI del dispositivo per consultare il report di ispezione GiggleTech.',
      placeholder: 'Inserisci IMEI a 15 cifre',
      button: 'Cerca report',
    },
    closingCta: {
      eyebrow: 'GET STARTED',
      title: 'Inizia con Giggle.',
      subtitle: 'Scarica gratis Desktop e iOS, oppure consulta manuali e API sviluppatori.',
      downloadsBtn: 'Vai ai Download',
      docsBtn: 'Documentazione',
      apiBtn: 'API Sviluppatori',
    },
    downloadsGroups: {
      publicBadge: 'Strumenti pubblici gratuiti',
      internalBadge: 'Terminale interno · Account team richiesto',
    },
    detailPages: {
      backToOverview: 'Torna alla panoramica',
      desktopEyebrow: 'GIGGLE DESKTOP',
      desktopTitle: 'Strumenti desktop per banchi tecnici.',
      desktopSubtitle: 'Senza login: attivazione batch, lettura USB e stampa termica in blocco.',
      checkEyebrow: 'GIGGLE CHECK · iOS',
      checkTitle: 'Ispezione mobile standardizzata in 43 punti.',
      checkSubtitle: '37 test hardware e 6 valutazioni estetiche con criteri documentati.',
      lifecycleEyebrow: 'INSIDE GIGGLETECH',
      lifecycleTitle: 'Controllo interno del ciclo di vita GiggleTech.',
      lifecycleSubtitle: 'Due percorsi di acquisto unificati via IMEI attraverso ERP e PDA proprietari.',
    },
  },
}
