import type { Locale } from './types'

export type WorkflowStageId = 'inbound' | 'qc' | 'transfer' | 'outbound'

export interface SourcingTrackCopy {
  id: 'market' | 'tender'
  badge: string
  title: string
  steps: [string, string, string]
  summary: string
}

export interface WorkflowStageCopy {
  id: WorkflowStageId
  step: string
  tabLabel: string
  terminal: string
  title: string
  description: string
  bullets: [string, string, string]
  captions: string[]
}

export interface WarehouseFlowCopy {
  eyebrow: string
  title: string
  subtitle: string
  sourcingLabel: string
  sourcingTracks: [SourcingTrackCopy, SourcingTrackCopy]
  convergeLabel: string
  transferRuleBadge: string
  transferRuleText: string
  stages: [WorkflowStageCopy, WorkflowStageCopy, WorkflowStageCopy, WorkflowStageCopy]
  clickToZoom: string
  closePreview: string
}

export interface HeroTraceNode {
  step: string
  title: string
  meta: string
  terminal: string
  href: string
}

export interface HeroTraceCopy {
  badge: string
  status: string
  sampleDevice: string
  nodes: [HeroTraceNode, HeroTraceNode, HeroTraceNode, HeroTraceNode, HeroTraceNode]
}

export const heroTraceCopy: Record<Locale, HeroTraceCopy> = {
  'zh-CN': {
    badge: 'IMEI 全程追溯',
    status: '全链路闭环',
    sampleDevice: 'IMEI 354106774696089 · iPhone 13 Pro Max',
    nodes: [
      {
        step: '01',
        title: '批量激活建档',
        meta: '自动读取硬件信息并写入 Excel',
        terminal: 'Desktop',
        href: '#desktop-tools',
      },
      {
        step: '02',
        title: 'iOS 43 项质检',
        meta: '功能检测、外观分级与质检报告',
        terminal: 'Giggle Check',
        href: '#giggle-check',
      },
      {
        step: '03',
        title: '插拔入库贴标',
        meta: '关联采购单入库，打印双条码贴机',
        terminal: 'Desktop + ERP',
        href: '#workflow-inbound',
      },
      {
        step: '04',
        title: 'PDA 移库留痕',
        meta: '质检上架与每一次库位移动扫码同步',
        terminal: 'Giggle PDA',
        href: '#workflow-transfer',
      },
      {
        step: '05',
        title: '扫码装箱出库',
        meta: '按箱扫描 IMEI 核验，ERP 自动出库',
        terminal: 'PDA + ERP',
        href: '#workflow-outbound',
      },
    ],
  },
  'zh-TW': {
    badge: 'IMEI 全程追溯',
    status: '全鏈路閉環',
    sampleDevice: 'IMEI 354106774696089 · iPhone 13 Pro Max',
    nodes: [
      {
        step: '01',
        title: '批次啟用建檔',
        meta: '自動讀取硬體資訊並寫入 Excel',
        terminal: 'Desktop',
        href: '#desktop-tools',
      },
      {
        step: '02',
        title: 'iOS 43 項質檢',
        meta: '功能檢測、外觀分級與質檢報告',
        terminal: 'Giggle Check',
        href: '#giggle-check',
      },
      {
        step: '03',
        title: '插拔入庫貼標',
        meta: '關聯採購單入庫，列印雙條碼貼機',
        terminal: 'Desktop + ERP',
        href: '#workflow-inbound',
      },
      {
        step: '04',
        title: 'PDA 移庫留痕',
        meta: '質檢上架與每一次庫位移動掃碼同步',
        terminal: 'Giggle PDA',
        href: '#workflow-transfer',
      },
      {
        step: '05',
        title: '掃碼裝箱出庫',
        meta: '按箱掃描 IMEI 核驗，ERP 自動出庫',
        terminal: 'PDA + ERP',
        href: '#workflow-outbound',
      },
    ],
  },
  en: {
    badge: 'IMEI Traceability',
    status: 'End-to-End Sync',
    sampleDevice: 'IMEI 354106774696089 · iPhone 13 Pro Max',
    nodes: [
      {
        step: '01',
        title: 'Bulk Activation & Logging',
        meta: 'Read hardware specs & auto-write Excel',
        terminal: 'Desktop',
        href: '#desktop-tools',
      },
      {
        step: '02',
        title: 'iOS 43-Point QC',
        meta: 'Hardware tests, grading & QC report',
        terminal: 'Giggle Check',
        href: '#giggle-check',
      },
      {
        step: '03',
        title: 'USB Inbound & Label',
        meta: 'Receive against PO & print IMEI label',
        terminal: 'Desktop + ERP',
        href: '#workflow-inbound',
      },
      {
        step: '04',
        title: 'PDA Bin Transfer',
        meta: 'Putaway & every shelf move scanned',
        terminal: 'Giggle PDA',
        href: '#workflow-transfer',
      },
      {
        step: '05',
        title: 'Scan Pack & Outbound',
        meta: 'Carton IMEI check synced to ERP',
        terminal: 'PDA + ERP',
        href: '#workflow-outbound',
      },
    ],
  },
  ja: {
    badge: 'IMEI 全工程トレーサビリティ',
    status: '一貫同期',
    sampleDevice: 'IMEI 354106774696089 · iPhone 13 Pro Max',
    nodes: [
      {
        step: '01',
        title: '一括アクティベーション',
        meta: '端末情報を自動取得し Excel 出力',
        terminal: 'Desktop',
        href: '#desktop-tools',
      },
      {
        step: '02',
        title: 'iOS 43 項目検品',
        meta: '機能検査・外観ランク・検品レポート',
        terminal: 'Giggle Check',
        href: '#giggle-check',
      },
      {
        step: '03',
        title: 'USB 入庫・ラベル貼付',
        meta: '発注書に紐づけ入庫・IMEI ラベル発行',
        terminal: 'Desktop + ERP',
        href: '#workflow-inbound',
      },
      {
        step: '04',
        title: 'PDA 棚移動ログ',
        meta: '棚入れから全ロケーション移動をスキャン',
        terminal: 'Giggle PDA',
        href: '#workflow-transfer',
      },
      {
        step: '05',
        title: '梱包スキャン・出荷',
        meta: '箱別 IMEI 照合で ERP 自動出荷',
        terminal: 'PDA + ERP',
        href: '#workflow-outbound',
      },
    ],
  },
  fr: {
    badge: 'Traçabilité IMEI',
    status: 'Flux continu',
    sampleDevice: 'IMEI 354106774696089 · iPhone 13 Pro Max',
    nodes: [
      {
        step: '01',
        title: 'Activation & fichier Excel',
        meta: 'Lecture matérielle et export automatique',
        terminal: 'Desktop',
        href: '#desktop-tools',
      },
      {
        step: '02',
        title: 'QC iOS 43 points',
        meta: 'Tests matériels, grade et rapport',
        terminal: 'Giggle Check',
        href: '#giggle-check',
      },
      {
        step: '03',
        title: 'Réception USB & étiquette',
        meta: 'Entrée sur bon d’achat et code-barres IMEI',
        terminal: 'Desktop + ERP',
        href: '#workflow-inbound',
      },
      {
        step: '04',
        title: 'Mouvements PDA tracés',
        meta: 'Mise en rayon et chaque transfert scanné',
        terminal: 'Giggle PDA',
        href: '#workflow-transfer',
      },
      {
        step: '05',
        title: 'Colisage & sortie ERP',
        meta: 'Scan IMEI par carton synchronisé ERP',
        terminal: 'PDA + ERP',
        href: '#workflow-outbound',
      },
    ],
  },
  es: {
    badge: 'Trazabilidad IMEI',
    status: 'Circuito cerrado',
    sampleDevice: 'IMEI 354106774696089 · iPhone 13 Pro Max',
    nodes: [
      {
        step: '01',
        title: 'Activación y Excel',
        meta: 'Lectura de hardware y registro automático',
        terminal: 'Desktop',
        href: '#desktop-tools',
      },
      {
        step: '02',
        title: 'QC iOS de 43 puntos',
        meta: 'Pruebas, grado estético e informe',
        terminal: 'Giggle Check',
        href: '#giggle-check',
      },
      {
        step: '03',
        title: 'Entrada USB y etiqueta',
        meta: 'Recepción PO e impresión de código IMEI',
        terminal: 'Desktop + ERP',
        href: '#workflow-inbound',
      },
      {
        step: '04',
        title: 'Traslados PDA trazados',
        meta: 'Alta en estantería y cada movimiento',
        terminal: 'Giggle PDA',
        href: '#workflow-transfer',
      },
      {
        step: '05',
        title: 'Embalaje y salida ERP',
        meta: 'Escaneo IMEI por caja con salida ERP',
        terminal: 'PDA + ERP',
        href: '#workflow-outbound',
      },
    ],
  },
  it: {
    badge: 'Tracciabilità IMEI',
    status: 'Flusso chiuso',
    sampleDevice: 'IMEI 354106774696089 · iPhone 13 Pro Max',
    nodes: [
      {
        step: '01',
        title: 'Attivazione & Excel',
        meta: 'Lettura hardware e registrazione automatica',
        terminal: 'Desktop',
        href: '#desktop-tools',
      },
      {
        step: '02',
        title: 'QC iOS 43 punti',
        meta: 'Test hardware, grado e report',
        terminal: 'Giggle Check',
        href: '#giggle-check',
      },
      {
        step: '03',
        title: 'Ingresso USB & etichetta',
        meta: 'Ricezione ordine e stampa barcode IMEI',
        terminal: 'Desktop + ERP',
        href: '#workflow-inbound',
      },
      {
        step: '04',
        title: 'Spostamenti PDA tracciati',
        meta: 'Stoccaggio e ogni cambio scaffale',
        terminal: 'Giggle PDA',
        href: '#workflow-transfer',
      },
      {
        step: '05',
        title: 'Imballaggio & uscita ERP',
        meta: 'Scansione IMEI per collo sincronizzata ERP',
        terminal: 'PDA + ERP',
        href: '#workflow-outbound',
      },
    ],
  },
}

export const warehouseFlowCopy: Record<Locale, WarehouseFlowCopy> = {
  'zh-CN': {
    eyebrow: '全流程作业 · Giggle ERP & PDA',
    title: '从采购到出库，全程围绕 IMEI 闭环流转。',
    subtitle:
      '无论是卖场前置激活质检，还是投标整批到仓，手机从插拔入库贴标、PDA 质检分类上架、每一次库位移动，到扫码装箱同步 ERP 出库，全链路实时可追溯。',
    sourcingLabel: '两种采购起点 · 统一合流进入标准化仓内作业',
    sourcingTracks: [
      {
        id: 'market',
        badge: '路径 A · 卖场采购',
        title: '卖场前置批量激活与 iOS 质检',
        steps: ['现场批量激活', 'iOS Giggle Check 质检', '回仓插拔入库 & 贴标'],
        summary:
          '在卖场收货现场先完成批量激活与 iOS 软件质检，带回仓库后关联采购单插拔入库并自动打印 IMEI 标签贴机。',
      },
      {
        id: 'tender',
        badge: '路径 B · 投标采购',
        title: '整批到仓插拔入库与建档贴标',
        steps: ['整批到仓点收', '插拔采购入库 & 激活', '自动打印 IMEI 标签贴机'],
        summary:
          '中标整批货源直接发回仓库，在桌面端关联采购单插拔识别入库，一站式完成激活、硬件建档与标签贴机。',
      },
    ],
    convergeLabel: '合流进入 4 步仓内与出库闭环',
    transferRuleBadge: '贯穿库内全程',
    transferRuleText:
      '手机在仓库内的每一次物理移动（收货 → 质检 → 维修 → 可售架 → 拣货），均需通过 Giggle PDA 扫码完成库位移动，确保账实 100% 一致。',
    stages: [
      {
        id: 'inbound',
        step: '01',
        tabLabel: '采购入库与贴标',
        terminal: 'Desktop + ERP',
        title: '插拔采购入库，即刻打印 IMEI 标签贴机',
        description:
          '在 Giggle 桌面端关联 ERP 采购单，手机插线自动读取 IMEI、型号、版本、颜色与电池健康度，同步调用标签模板打印条码并贴至机身，成为全仓流转的唯一身份凭证。',
        bullets: [
          '关联 ERP 采购单实时核对需求数与已收数，防漏收、防重收',
          '同一窗口无缝切换「交付清单」与「标签打印」，支持自动激活与换电阈值提醒',
          '机身实贴 IMEI + S/N 双条码标签，后续 PDA 扫码一扫即识别',
        ],
        captions: [
          'ERP 采购收货 · 交付清单',
          '插拔即打 · 标签模板预览',
          '实机贴标效果 · iPhone 14 128G',
        ],
      },
      {
        id: 'qc',
        step: '02',
        tabLabel: '质检分类与上架',
        terminal: 'Giggle PDA',
        title: 'PDA 扫描 IMEI 质检分级，同步绑定库位上架',
        description:
          '入库贴标后，仓内质检员在 PDA 上选定作业类型与目标库位，按等级（A+ / A / A2 / B 等）连续扫描机身 IMEI，自动记录外观问题并完成库存上架。',
        bullets: [
          '先锁定作业类型（如 HK 质检分类）与目标可售区库位，减少重复录入',
          '按等级标签切换连续扫码，实时展示型号、版本、颜色与原库位',
          '一键「确认质检」，成色分级、问题备注与上架库位同步写入 ERP',
        ],
        captions: [
          '选定作业类型与目标库位',
          '按等级分区等待扫描 IMEI',
          '扫码识别成色与瑕疵并确认上架',
        ],
      },
      {
        id: 'transfer',
        step: '03',
        tabLabel: '库位移动（全程）',
        terminal: 'Giggle PDA',
        title: '库内每一次物理移动，均需 PDA 扫码变更库位',
        description:
          '从收货区、质检区、维修区到可售货架，手机在库内发生的任何位置变更都通过 PDA「库位移动」扫码登记，让每一台 IMEI 的实时库位随时可查。',
        bullets: [
          '先锁定目标库位，再连续扫描待移动设备 IMEI，即时核对原库位与等级',
          'PDA 工作台覆盖 13 项高频仓内作业：移库、调拨、盘点、维修、退货等',
          '每次移动自动留痕，彻底消除"系统有库存、货架找不到"的账实偏差',
        ],
        captions: [
          'PDA 库位移动 · 扫目标库位与 IMEI',
          'Giggle PDA 工作台 · 13 项仓内作业模块',
        ],
      },
      {
        id: 'outbound',
        step: '04',
        tabLabel: '装箱打包与出库',
        terminal: 'Giggle PDA + ERP',
        title: '按箱扫描 IMEI 核对打包，同步 ERP 完成出库',
        description:
          '出库发货时在 PDA 打开销售订单「装箱明细」，支持多箱并行（如箱 1 · 50 台、箱 2 · 50 台），逐台扫描 IMEI 校验 SKU、等级与库位后一键提交，ERP 自动完成出库核销。',
        bullets: [
          '关联销售订单按箱计数，支持随时「+ 新箱」，大批量出库条理清晰',
          '逐台扫描 IMEI 即时核对型号、版本、颜色、等级与 SKU，防止错装漏装',
          '点击「提交全部装箱」直连 ERP，自动生成装箱单并扣减对应 IMEI 库存',
        ],
        captions: ['PDA 出库装箱明细 · 按箱扫码核对并提交 ERP 出库'],
      },
    ],
    clickToZoom: '点击查看大图',
    closePreview: '关闭预览',
  },

  'zh-TW': {
    eyebrow: '全流程作業 · Giggle ERP & PDA',
    title: '從採購到出庫，全程圍繞 IMEI 閉環流轉。',
    subtitle:
      '無論是賣場前置啟用質檢，還是投標整批到倉，手機從插拔入庫貼標、PDA 質檢分類上架、每一次庫位移動，到掃碼裝箱同步 ERP 出庫，全鏈路即時可追溯。',
    sourcingLabel: '兩種採購起點 · 統一合流進入標準化倉內作業',
    sourcingTracks: [
      {
        id: 'market',
        badge: '路徑 A · 賣場採購',
        title: '賣場前置批次啟用與 iOS 質檢',
        steps: ['現場批次啟用', 'iOS Giggle Check 質檢', '回倉插拔入庫 & 貼標'],
        summary:
          '在賣場收貨現場先完成批次啟用與 iOS 軟體質檢，帶回倉庫後關聯採購單插拔入庫並自動列印 IMEI 標籤貼機。',
      },
      {
        id: 'tender',
        badge: '路徑 B · 投標採購',
        title: '整批到倉插拔入庫與建檔貼標',
        steps: ['整批到倉點收', '插拔採購入庫 & 啟用', '自動列印 IMEI 標籤貼機'],
        summary:
          '中標整批貨源直接發回倉庫，在桌面端關聯採購單插拔辨識入庫，一站式完成啟用、硬體建檔與標籤貼機。',
      },
    ],
    convergeLabel: '合流進入 4 步倉內與出庫閉環',
    transferRuleBadge: '貫穿庫內全程',
    transferRuleText:
      '手機在倉庫內的每一次物理移動（收貨 → 質檢 → 維修 → 可售架 → 揀貨），均須透過 Giggle PDA 掃碼完成庫位移動，確保帳實 100% 一致。',
    stages: [
      {
        id: 'inbound',
        step: '01',
        tabLabel: '採購入庫與貼標',
        terminal: 'Desktop + ERP',
        title: '插拔採購入庫，即刻列印 IMEI 標籤貼機',
        description:
          '在 Giggle 桌面端關聯 ERP 採購單，手機插線自動讀取 IMEI、型號、版本、顏色與電池健康度，同步呼叫標籤模板列印條碼並貼至機身，成為全倉流轉的唯一身份憑證。',
        bullets: [
          '關聯 ERP 採購單即時核對需求數與已收數，防漏收、防重收',
          '同一視窗無縫切換「交付清單」與「標籤列印」，支援自動啟用與換電門檻提醒',
          '機身實貼 IMEI + S/N 雙條碼標籤，後續 PDA 掃碼一掃即辨識',
        ],
        captions: [
          'ERP 採購收貨 · 交付清單',
          '插拔即印 · 標籤模板預覽',
          '實機貼標效果 · iPhone 14 128G',
        ],
      },
      {
        id: 'qc',
        step: '02',
        tabLabel: '質檢分類與上架',
        terminal: 'Giggle PDA',
        title: 'PDA 掃描 IMEI 質檢分級，同步綁定庫位上架',
        description:
          '入庫貼標後，倉內質檢員在 PDA 上選定作業類型與目標庫位，按等級（A+ / A / A2 / B 等）連續掃描機身 IMEI，自動記錄外觀問題並完成庫存上架。',
        bullets: [
          '先鎖定作業類型（如 HK 質檢分類）與目標可售區庫位，減少重複輸入',
          '按等級標籤切換連續掃碼，即時展示型號、版本、顏色與原庫位',
          '一鍵「確認質檢」，成色分級、問題備註與上架庫位同步寫入 ERP',
        ],
        captions: [
          '選定作業類型與目標庫位',
          '按等級分區等待掃描 IMEI',
          '掃碼辨識成色與瑕疵並確認上架',
        ],
      },
      {
        id: 'transfer',
        step: '03',
        tabLabel: '庫位移動（全程）',
        terminal: 'Giggle PDA',
        title: '庫內每一次物理移動，均須 PDA 掃碼變更庫位',
        description:
          '從收貨區、質檢區、維修區到可售貨架，手機在庫內發生的任何位置變更都透過 PDA「庫位移動」掃碼登記，讓每一台 IMEI 的即時庫位隨時可查。',
        bullets: [
          '先鎖定目標庫位，再連續掃描待移動裝置 IMEI，即時核對原庫位與等級',
          'PDA 工作台涵蓋 13 項高頻倉內作業：移庫、調撥、盤點、維修、退貨等',
          '每次移動自動留痕，徹底消除「系統有庫存、貨架找不到」的帳實偏差',
        ],
        captions: [
          'PDA 庫位移動 · 掃目標庫位與 IMEI',
          'Giggle PDA 工作台 · 13 項倉內作業模組',
        ],
      },
      {
        id: 'outbound',
        step: '04',
        tabLabel: '裝箱打包與出庫',
        terminal: 'Giggle PDA + ERP',
        title: '按箱掃描 IMEI 核對打包，同步 ERP 完成出庫',
        description:
          '出庫發貨時在 PDA 開啟銷售訂單「裝箱明細」，支援多箱並行（如箱 1 · 50 台、箱 2 · 50 台），逐台掃描 IMEI 校驗 SKU、等級與庫位後一鍵提交，ERP 自動完成出庫核銷。',
        bullets: [
          '關聯銷售訂單按箱計數，支援隨時「+ 新箱」，大批量出庫條理清晰',
          '逐台掃描 IMEI 即時核對型號、版本、顏色、等級與 SKU，防止錯裝漏裝',
          '點擊「提交全部裝箱」直連 ERP，自動產生裝箱單並扣減對應 IMEI 庫存',
        ],
        captions: ['PDA 出庫裝箱明細 · 按箱掃碼核對並提交 ERP 出庫'],
      },
    ],
    clickToZoom: '點擊檢視大圖',
    closePreview: '關閉預覽',
  },

  en: {
    eyebrow: 'End-to-End Operations · Giggle ERP & PDA',
    title: 'From sourcing to outbound, every IMEI stays in sync.',
    subtitle:
      'Whether devices are pre-inspected on the sourcing floor or delivered in bulk tender lots, every iPhone moves through USB inbound & labeling, PDA grading & putaway, bin-to-bin transfers, and carton packing synced straight to ERP.',
    sourcingLabel: 'Two sourcing tracks · Converging into one standardized warehouse pipeline',
    sourcingTracks: [
      {
        id: 'market',
        badge: 'Track A · Market Sourcing',
        title: 'On-site bulk activation & iOS QC',
        steps: ['Activate in bulk on-site', 'iOS Giggle Check QC', 'USB inbound & label at warehouse'],
        summary:
          'Activate devices and run Giggle Check on-site during market procurement, then plug in back at the warehouse to receive against the PO and print IMEI labels.',
      },
      {
        id: 'tender',
        badge: 'Track B · Tender / Bulk Sourcing',
        title: 'Bulk warehouse USB inbound & labeling',
        steps: ['Bulk lot arrival', 'USB PO inbound & activate', 'Auto-print & apply IMEI label'],
        summary:
          'Bulk tender lots arrive directly at the warehouse—plug in to match the ERP purchase order, capture hardware specs, and print IMEI/SN labels in one pass.',
      },
    ],
    convergeLabel: 'Converged 4-stage warehouse & fulfillment loop',
    transferRuleBadge: 'Always-On Floor Rule',
    transferRuleText:
      'Every physical move inside the warehouse (receiving → QC → repair → sellable shelf → picking) is scanned via Giggle PDA Bin Transfer so ERP locations always match physical stock.',
    stages: [
      {
        id: 'inbound',
        step: '01',
        tabLabel: 'Inbound & Labeling',
        terminal: 'Desktop + ERP',
        title: 'USB plug-in PO receiving with instant IMEI label printing',
        description:
          'Link an ERP purchase order in Giggle Desktop, plug in each iPhone to read IMEI, model, region, color, and battery health, and immediately print the thermal barcode label applied to the handset.',
        bullets: [
          'Tracks ordered vs. received counts live against the ERP purchase order',
          'Switch between Delivery List and Label Printing in one workspace with auto-activate & battery threshold options',
          'Physical IMEI + S/N dual-barcode label becomes the unit identity for all PDA scans',
        ],
        captions: [
          'ERP Purchase Inbound · Delivery List',
          'Plug-in Label Printing · Live Template',
          'Labeled Handset · iPhone 14 128G',
        ],
      },
      {
        id: 'qc',
        step: '02',
        tabLabel: 'QC Grading & Putaway',
        terminal: 'Giggle PDA',
        title: 'Scan IMEIs on PDA to grade, flag defects, and put away',
        description:
          'After labeling, warehouse QC staff pick the workflow type and target bin on the PDA, scan IMEIs by grade (A+, A, A2, B), log cosmetic notes, and put stock straight onto sellable shelves.',
        bullets: [
          'Lock the QC workflow type and destination bin once to avoid repetitive input',
          'Switch grade tabs and scan IMEIs continuously with live model, region, color, and current bin readout',
          'Confirm QC in one tap to sync final grade, defect tags, and shelf bin into ERP',
        ],
        captions: [
          'Select QC workflow & target shelf bin',
          'Switch grade tabs & scan IMEIs',
          'Verify device details, defect tags & confirm',
        ],
      },
      {
        id: 'transfer',
        step: '03',
        tabLabel: 'Bin Transfer (Every Move)',
        terminal: 'Giggle PDA',
        title: 'Every physical movement inside the warehouse is scanned on PDA',
        description:
          'Whenever a phone moves between receiving, QC, repair, or sellable racks, operators scan the destination bin and IMEI on Giggle PDA so inventory location never drifts.',
        bullets: [
          'Scan target bin first, then scan IMEIs continuously with instant origin-bin & grade verification',
          'PDA workbench covers 13 floor workflows: bin transfer, inter-warehouse transfer, stocktake, repair, returns',
          'Full audit trail per IMEI eliminates phantom stock and misplaced handsets',
        ],
        captions: [
          'PDA Bin Transfer · Target Bin + IMEI Scan',
          'Giggle PDA Workbench · 13 Warehouse Modules',
        ],
      },
      {
        id: 'outbound',
        step: '04',
        tabLabel: 'Packing & ERP Outbound',
        terminal: 'Giggle PDA + ERP',
        title: 'Carton-by-carton IMEI packing synced directly to ERP outbound',
        description:
          'During dispatch, open the sales order packing list on PDA, manage multiple cartons in parallel (e.g. Box 1 · 50 pcs, Box 2 · 50 pcs), scan each IMEI to validate SKU & grade, and submit to complete ERP outbound.',
        bullets: [
          'Order-linked carton counters with one-tap "+ New Box" for high-volume wholesale shipments',
          'Real-time verification of model, region, color, grade, and SKU on every scan',
          'Submitting all cartons syncs packing lists and deducts IMEI inventory automatically in ERP',
        ],
        captions: ['PDA Outbound Packing · Carton-by-Carton IMEI Scan & ERP Sync'],
      },
    ],
    clickToZoom: 'Click to enlarge',
    closePreview: 'Close preview',
  },

  ja: {
    eyebrow: '一貫オペレーション · Giggle ERP & PDA',
    title: '仕入れから出荷まで、すべての工程を IMEI で一元管理。',
    subtitle:
      '店頭買付での事前アクティベーション・検品から、入札一括入荷まで。USB 接続入庫・ラベル貼付、PDA 検品分類・棚入れ、庫内移動、梱包スキャン・ERP 出荷まで一気通貫で追跡できます。',
    sourcingLabel: '2 つの仕入れルート · 標準化された倉庫フローへ合流',
    sourcingTracks: [
      {
        id: 'market',
        badge: 'ルート A · 店頭・市場買付',
        title: '現地での一括アクティベーション＆iOS 検品',
        steps: ['現地で一括アクティベーション', 'iOS Giggle Check 検品', '帰社後に USB 入庫＆ラベル貼付'],
        summary:
          '買付現場で一括アクティベーションと iOS ソフトウェア検品を完了し、倉庫へ戻った後に発注書と紐づけて USB 入庫・IMEI ラベル発行を行います。',
      },
      {
        id: 'tender',
        badge: 'ルート B · 入札・一括仕入れ',
        title: '倉庫一括入荷・USB 入庫＆ラベル貼付',
        steps: ['倉庫へ一括到着', 'USB 接続で発注入庫＆初期化', 'IMEI ラベル自動印刷・貼付'],
        summary:
          '入札で仕入れた端末は倉庫へ直接納品。デスクトップで発注書と紐づけて USB 接続入庫し、端末情報登録とラベル貼付を一度に完了します。',
      },
    ],
    convergeLabel: '4 ステップの倉庫・出荷クローズドループ',
    transferRuleBadge: '庫内共通ルール',
    transferRuleText:
      '倉庫内でのあらゆる物理移動（入荷 → 検品 → 修理 → 販売棚 → ピッキング）は必ず Giggle PDA でロケーション移動をスキャンし、在庫と実物を 100% 一致させます。',
    stages: [
      {
        id: 'inbound',
        step: '01',
        tabLabel: '発注入庫・ラベル貼付',
        terminal: 'Desktop + ERP',
        title: 'USB 接続で発注入庫し、その場で IMEI ラベルを貼付',
        description:
          'Giggle デスクトップで ERP 発注書を選択し、端末を接続するだけで IMEI・モデル・地域・カラー・バッテリー状態を読み取り、そのままバーコードラベルを印刷して本体に貼付します。',
        bullets: [
          'ERP 発注書の予定数と入庫済数をリアルタイム照合し、漏れや重複を防止',
          '同一画面で「納品リスト」と「ラベル印刷」を切替、自動アクティベーションや電池基準値にも対応',
          'IMEI＋S/N のデュアルバーコードラベルを貼付し、以降の PDA スキャン基盤に',
        ],
        captions: [
          'ERP 発注入庫 · 納品リスト',
          '接続即印刷 · ラベルテンプレート',
          '実機貼付例 · iPhone 14 128G',
        ],
      },
      {
        id: 'qc',
        step: '02',
        tabLabel: '検品分類・棚入れ',
        terminal: 'Giggle PDA',
        title: 'PDA で IMEI をスキャンし、グレード分類と棚入れを同時完了',
        description:
          'ラベル貼付後、PDA で作業タイプと移動先ロケーションを選択し、グレード（A+ / A / A2 / B など）ごとに IMEI を連続スキャン。外観メモの記録と棚入れを同時に完了します。',
        bullets: [
          '作業タイプと販売棚ロケーションを最初に固定し、入力手間を削減',
          'グレードタブを切り替えながら連続スキャン、モデル・地域・現在棚を即時表示',
          'ワンタップ確定でグレード・不良項目・棚番を ERP 在庫へ即時反映',
        ],
        captions: [
          '作業タイプと移動先棚を選択',
          'グレード別に IMEI スキャン待機',
          '端末情報・外観メモを確認して確定',
        ],
      },
      {
        id: 'transfer',
        step: '03',
        tabLabel: 'ロケーション移動（常時）',
        terminal: 'Giggle PDA',
        title: '庫内のあらゆる移動を PDA スキャンで記録',
        description:
          '入荷区・検品区・修理区・販売棚の間で端末を移動するたび、PDA の「ロケーション移動」でスキャン登録。すべての IMEI の現在位置を常に正確に把握できます。',
        bullets: [
          '移動先棚を先に指定し、IMEI を連続スキャンして元棚・グレードを即時確認',
          '移動・拠点間転送・棚卸・修理・返品など 13 の倉庫業務モジュールを搭載',
          '全移動履歴を IMEI 単位で記録し、棚ズレや紛失を防止',
        ],
        captions: [
          'PDA ロケーション移動 · 棚指定＆連続スキャン',
          'Giggle PDA ワークベンチ · 13 の倉庫業務モジュール',
        ],
      },
      {
        id: 'outbound',
        step: '04',
        tabLabel: '梱包・ERP 出荷',
        terminal: 'Giggle PDA + ERP',
        title: '箱ごとに IMEI をスキャン検品し、ERP 出荷まで自動連携',
        description:
          '出荷時は PDA で受注の「梱包明細」を開き、複数箱（箱 1・50 台、箱 2・50 台など）を並行管理。IMEI を 1 台ずつスキャンして SKU・グレードを照合し、一括送信で ERP 出荷を完了します。',
        bullets: [
          '受注伝票に紐づけて箱別カウント、随時「＋新規箱」追加で大口出荷も整理',
          'スキャンごとにモデル・地域・カラー・グレード・SKU を即時照合し誤出荷を防止',
          '梱包確定と同時に ERP へ連携し、梱包明細生成と IMEI 在庫引当・出庫を自動実行',
        ],
        captions: ['PDA 出荷梱包明細 · 箱別 IMEI スキャン＆ERP 連携'],
      },
    ],
    clickToZoom: 'クリックして拡大',
    closePreview: 'プレビューを閉じる',
  },

  fr: {
    eyebrow: 'Flux complet · Giggle ERP & PDA',
    title: 'De l’achat à l’expédition, chaque IMEI reste tracé en continu.',
    subtitle:
      'Qu’il s’agisse d’achats sur place avec QC préalable ou de lots d’appel d’offres livrés en bloc, chaque iPhone suit un cycle unifié : réception USB et étiquetage, classement QC et mise en rayon PDA, transferts de rayon et colisage ERP.',
    sourcingLabel: 'Deux voies d’approvisionnement · Un flux d’entrepôt unifié',
    sourcingTracks: [
      {
        id: 'market',
        badge: 'Voie A · Achat terrain / marché',
        title: 'Activation groupée et QC iOS sur place',
        steps: ['Activation sur place', 'QC iOS Giggle Check', 'Réception USB & étiquetage'],
        summary:
          'Activez et testez les appareils avec Giggle Check dès l’achat sur site, puis branchez-les à l’entrepôt pour la réception PO et l’impression d’étiquettes IMEI.',
      },
      {
        id: 'tender',
        badge: 'Voie B · Appel d’offres / lots',
        title: 'Réception USB en lot et étiquetage en entrepôt',
        steps: ['Arrivée du lot', 'Réception PO USB & activation', 'Impression & pose d’étiquette IMEI'],
        summary:
          'Les lots arrivent directement en entrepôt : branchez les appareils sur le bon d’achat ERP pour les enregistrer et imprimer immédiatement les étiquettes IMEI/SN.',
      },
    ],
    convergeLabel: 'Boucle d’entrepôt et d’expédition en 4 étapes',
    transferRuleBadge: 'Règle permanente en entrepôt',
    transferRuleText:
      'Chaque déplacement physique en entrepôt (réception → QC → réparation → rayon vendable → picking) est scanné sur Giggle PDA pour garder l’ERP 100 % aligné.',
    stages: [
      {
        id: 'inbound',
        step: '01',
        tabLabel: 'Réception & étiquetage',
        terminal: 'Desktop + ERP',
        title: 'Réception achat par USB et impression immédiate d’étiquette IMEI',
        description:
          'Associez un bon d’achat ERP dans Giggle Desktop, branchez chaque iPhone pour lire IMEI, modèle, région, couleur et batterie, puis imprimez aussitôt son étiquette code-barres.',
        bullets: [
          'Suivi en direct des quantités commandées vs reçues sur le bon d’achat ERP',
          'Bascule instantanée entre liste de livraison et impression d’étiquettes dans la même fenêtre',
          'Étiquette physique double code-barres IMEI + S/N prête pour tous les scans PDA',
        ],
        captions: [
          'Réception achat ERP · Liste de livraison',
          'Impression d’étiquettes · Aperçu du modèle',
          'Appareil étiqueté · iPhone 14 128G',
        ],
      },
      {
        id: 'qc',
        step: '02',
        tabLabel: 'Classement QC & rangement',
        terminal: 'Giggle PDA',
        title: 'Scanner les IMEI sur PDA pour grader et ranger en rayon',
        description:
          'Après étiquetage, sélectionnez le type d’opération et l’emplacement cible sur le PDA, scannez les IMEI par grade (A+, A, A2, B) et enregistrez défauts et mise en rayon.',
        bullets: [
          'Verrouillez une fois le type de contrôle et le rayon cible pour éviter les saisies répétitives',
          'Scan continu par onglet de grade avec affichage instantané du modèle, couleur et emplacement',
          'Validation en un clic synchronisant grade, remarques QC et rayon dans l’ERP',
        ],
        captions: [
          'Choix du type de contrôle et du rayon cible',
          'Scan continu des IMEI par grade',
          'Vérification des détails, défauts et confirmation',
        ],
      },
      {
        id: 'transfer',
        step: '03',
        tabLabel: 'Transfert de rayon',
        terminal: 'Giggle PDA',
        title: 'Chaque mouvement physique en stock passe par un scan PDA',
        description:
          'Entre réception, QC, réparation et rayons vendables, chaque changement d’emplacement est enregistré via « Transfert de rayon » sur Giggle PDA.',
        bullets: [
          'Scannez le rayon cible puis les IMEI en continu avec vérification du rayon d’origine',
          '13 modules d’entrepôt sur le PDA : transfert, inter-entrepôts, inventaire, réparation, retours',
          'Historique complet par IMEI supprimant tout écart entre stock ERP et rayon physique',
        ],
        captions: [
          'Transfert de rayon PDA · Rayon cible + scan IMEI',
          'Espace de travail Giggle PDA · 13 modules entrepôt',
        ],
      },
      {
        id: 'outbound',
        step: '04',
        tabLabel: 'Colisage & sortie ERP',
        terminal: 'Giggle PDA + ERP',
        title: 'Colisage IMEI carton par carton synchronisé avec la sortie ERP',
        description:
          'Ouvrez la commande client sur le PDA, gérez plusieurs cartons en parallèle (Carton 1 · 50 u., Carton 2 · 50 u.), scannez chaque IMEI pour contrôler SKU et grade, puis validez la sortie ERP.',
        bullets: [
          'Comptage par carton lié à la commande avec ajout de carton en un clic',
          'Contrôle immédiat modèle, région, couleur, grade et SKU à chaque scan',
          'Validation globale synchronisée avec l’ERP pour générer la liste de colisage et déduire le stock',
        ],
        captions: ['Détail de colisage PDA · Scan IMEI par carton et sortie ERP'],
      },
    ],
    clickToZoom: 'Cliquer pour agrandir',
    closePreview: 'Fermer l’aperçu',
  },

  es: {
    eyebrow: 'Flujo completo · Giggle ERP y PDA',
    title: 'De la compra a la salida, cada IMEI sigue un circuito cerrado.',
    subtitle:
      'Tanto en compras en tienda con QC previo como en lotes de licitación, cada iPhone pasa por recepción USB y etiquetado, clasificación QC y ubicación en PDA, movimientos de ubicación y embalaje conectado al ERP.',
    sourcingLabel: 'Dos orígenes de compra · Un mismo flujo estandarizado de almacén',
    sourcingTracks: [
      {
        id: 'market',
        badge: 'Ruta A · Compra en mercado',
        title: 'Activación por lotes y QC iOS en sitio',
        steps: ['Activación en sitio', 'QC iOS Giggle Check', 'Entrada USB y etiquetado'],
        summary:
          'Activa y revisa los equipos con Giggle Check en el punto de compra, y al volver al almacén conéctalos por USB contra el pedido de compra para imprimir su etiqueta IMEI.',
      },
      {
        id: 'tender',
        badge: 'Ruta B · Compra por licitación',
        title: 'Entrada USB por lote y etiquetado en almacén',
        steps: ['Llegada del lote', 'Entrada PO USB y activación', 'Impresión y pegado de etiqueta IMEI'],
        summary:
          'Los lotes llegan directamente al almacén: conecta los equipos al pedido de compra en Desktop para registrar datos de hardware e imprimir etiquetas IMEI/SN al instante.',
      },
    ],
    convergeLabel: 'Circuito de almacén y salida en 4 fases',
    transferRuleBadge: 'Regla continua en almacén',
    transferRuleText:
      'Cada movimiento físico dentro del almacén (recepción → QC → reparación → estantería → picking) se escanea con Giggle PDA para mantener el ERP 100 % exacto.',
    stages: [
      {
        id: 'inbound',
        step: '01',
        tabLabel: 'Entrada y etiquetado',
        terminal: 'Desktop + ERP',
        title: 'Entrada por USB ligada al pedido y etiqueta IMEI al instante',
        description:
          'Vincula un pedido de compra del ERP en Giggle Desktop, conecta el iPhone para leer IMEI, modelo, región, color y batería, e imprime de inmediato la etiqueta de código de barras.',
        bullets: [
          'Control en vivo de unidades solicitadas vs. recibidas en el pedido ERP',
          'Alterna entre Lista de entrega e Impresión de etiquetas en la misma ventana',
          'Etiqueta física con doble código IMEI + S/N lista para todo el flujo PDA',
        ],
        captions: [
          'Recepción ERP · Lista de entrega',
          'Impresión por USB · Plantilla de etiqueta',
          'Equipo etiquetado · iPhone 14 128G',
        ],
      },
      {
        id: 'qc',
        step: '02',
        tabLabel: 'Clasificación QC y alta',
        terminal: 'Giggle PDA',
        title: 'Escanea IMEI en PDA para clasificar grado y ubicar en estantería',
        description:
          'Tras etiquetar, selecciona el tipo de operación y ubicación destino en la PDA, escanea IMEI por grado (A+, A, A2, B) y registra incidencias y ubicación en un solo paso.',
        bullets: [
          'Fija una vez el tipo de QC y la ubicación vendible destino para agilizar el escaneo',
          'Cambia entre pestañas de grado con lectura inmediata de modelo, color y ubicación actual',
          'Confirma con un toque para sincronizar grado, defectos y ubicación en el ERP',
        ],
        captions: [
          'Elegir tipo de QC y ubicación destino',
          'Escaneo continuo de IMEI por grado',
          'Verificar detalles, incidencias y confirmar',
        ],
      },
      {
        id: 'transfer',
        step: '03',
        tabLabel: 'Movimiento de ubicación',
        terminal: 'Giggle PDA',
        title: 'Cada movimiento físico en almacén se registra escaneando en PDA',
        description:
          'Entre recepción, QC, reparación y estanterías vendibles, cualquier traslado se registra con «Movimiento de ubicación» en Giggle PDA.',
        bullets: [
          'Escanea primero la ubicación destino y luego los IMEI en serie con control de origen',
          '13 módulos de almacén en PDA: traslados, transferencias, inventario, reparación y devoluciones',
          'Trazabilidad total por IMEI sin desajustes entre stock ERP y estantería física',
        ],
        captions: [
          'Movimiento de ubicación PDA · Destino + escaneo IMEI',
          'Panel Giggle PDA · 13 módulos de almacén',
        ],
      },
      {
        id: 'outbound',
        step: '04',
        tabLabel: 'Embalaje y salida ERP',
        terminal: 'Giggle PDA + ERP',
        title: 'Embalaje por caja escaneando IMEI y salida automática en ERP',
        description:
          'Abre el detalle de embalaje del pedido en PDA, gestiona varias cajas en paralelo (Caja 1 · 50 uds., Caja 2 · 50 uds.), escanea cada IMEI para validar SKU y grado y envía la salida al ERP.',
        bullets: [
          'Conteo por caja vinculado al pedido con botón "+ Nueva caja" para envíos grandes',
          'Validación instantánea de modelo, región, color, grado y SKU en cada escaneo',
          'Enviar todo el embalaje sincroniza listas de empaque y descuenta el IMEI en el ERP',
        ],
        captions: ['Detalle de embalaje PDA · Escaneo IMEI por caja y salida ERP'],
      },
    ],
    clickToZoom: 'Haz clic para ampliar',
    closePreview: 'Cerrar vista previa',
  },

  it: {
    eyebrow: 'Flusso completo · Giggle ERP & PDA',
    title: 'Dall’acquisto alla spedizione, ogni IMEI resta tracciato.',
    subtitle:
      'Sia negli acquisti in mercato con QC sul posto sia nei lotti da gara, ogni iPhone segue ingresso USB ed etichettatura, classificazione QC e stoccaggio su PDA, movimenti di scaffale e imballaggio connesso all’ERP.',
    sourcingLabel: 'Due percorsi di acquisto · Un unico flusso di magazzino',
    sourcingTracks: [
      {
        id: 'market',
        badge: 'Percorso A · Acquisto sul mercato',
        title: 'Attivazione in lotto e QC iOS sul posto',
        steps: ['Attivazione sul posto', 'QC iOS Giggle Check', 'Ingresso USB & etichettatura'],
        summary:
          'Attiva e testa i dispositivi con Giggle Check direttamente sul posto, poi collegali via USB in magazzino sull’ordine d’acquisto per stampare l’etichetta IMEI.',
      },
      {
        id: 'tender',
        badge: 'Percorso B · Acquisto da gara / lotto',
        title: 'Ingresso USB in lotto ed etichettatura in magazzino',
        steps: ['Arrivo lotto in magazzino', 'Ingresso PO USB & attivazione', 'Stampa & posa etichetta IMEI'],
        summary:
          'I lotti arrivano direttamente in magazzino: collega i dispositivi all’ordine ERP su Desktop per registrare i dati hardware e stampare subito le etichette IMEI/SN.',
      },
    ],
    convergeLabel: 'Ciclo di magazzino e spedizione in 4 fasi',
    transferRuleBadge: 'Regola costante in magazzino',
    transferRuleText:
      'Ogni spostamento fisico in magazzino (ricezione → QC → riparazione → scaffale vendibile → picking) viene scansionato su Giggle PDA per mantenere l’ERP sempre allineato.',
    stages: [
      {
        id: 'inbound',
        step: '01',
        tabLabel: 'Ingresso & etichettatura',
        terminal: 'Desktop + ERP',
        title: 'Ingresso USB su ordine ERP e stampa immediata etichetta IMEI',
        description:
          'Collega un ordine d’acquisto ERP su Giggle Desktop, inserisci l’iPhone via USB per leggere IMEI, modello, regione, colore e batteria e stampa subito l’etichetta barcode da applicare.',
        bullets: [
          'Verifica in tempo reale tra quantità ordinata e ricevuta sull’ordine ERP',
          'Passa da Lista consegna a Stampa etichette nella stessa finestra con opzioni batteria e attivazione',
          'Etichetta fisica con doppio codice IMEI + S/N pronta per tutte le scansioni PDA',
        ],
        captions: [
          'Ricezione acquisto ERP · Lista consegna',
          'Stampa etichette USB · Anteprima modello',
          'Dispositivo etichettato · iPhone 14 128G',
        ],
      },
      {
        id: 'qc',
        step: '02',
        tabLabel: 'Classificazione QC & scaffale',
        terminal: 'Giggle PDA',
        title: 'Scansiona gli IMEI su PDA per classificare il grado e stoccare',
        description:
          'Dopo l’etichettatura, scegli tipo di attività e posizione destinazione sul PDA, scansiona gli IMEI per grado (A+, A, A2, B) e registra note estetiche e messa a scaffale.',
        bullets: [
          'Imposta una volta tipo di QC e posizione vendibile per velocizzare la scansione',
          'Cambia scheda grado in scansione continua con lettura immediata di modello, colore e posizione',
          'Conferma con un tocco per sincronizzare grado, difetti e scaffale nell’ERP',
        ],
        captions: [
          'Scegli tipo QC e posizione destinazione',
          'Scansione continua IMEI per grado',
          'Verifica dettagli, difetti e conferma',
        ],
      },
      {
        id: 'transfer',
        step: '03',
        tabLabel: 'Spostamento posizione',
        terminal: 'Giggle PDA',
        title: 'Ogni spostamento fisico in magazzino passa dalla scansione PDA',
        description:
          'Tra ricezione, QC, riparazione e scaffali vendibili, ogni cambio posizione viene registrato con «Spostamento posizione» su Giggle PDA.',
        bullets: [
          'Scansiona la posizione destinazione e poi gli IMEI in serie con controllo della posizione attuale',
          '13 moduli operativi sul PDA: spostamenti, trasferimenti, inventario, riparazioni e resi',
          'Tracciabilità completa per IMEI eliminando discrepanze tra ERP e magazzino fisico',
        ],
        captions: [
          'Spostamento PDA · Destinazione + scansione IMEI',
          'Area lavoro Giggle PDA · 13 moduli magazzino',
        ],
      },
      {
        id: 'outbound',
        step: '04',
        tabLabel: 'Imballaggio & uscita ERP',
        terminal: 'Giggle PDA + ERP',
        title: 'Imballaggio per collo con scansione IMEI e uscita ERP automatica',
        description:
          'Apri i dettagli imballaggio dell’ordine sul PDA, gestisci più colli in parallelo (Collo 1 · 50 pz., Collo 2 · 50 pz.), scansiona ogni IMEI per validare SKU e grado e conferma l’uscita ERP.',
        bullets: [
          'Conteggio per collo legato all’ordine con aggiunta rapida "+ Nuovo collo"',
          'Controllo immediato di modello, regione, colore, grado e SKU ad ogni scansione',
          'L’invio finale sincronizza le packing list e scarica automaticamente l’IMEI in ERP',
        ],
        captions: ['Dettaglio imballaggio PDA · Scansione IMEI per collo e uscita ERP'],
      },
    ],
    clickToZoom: 'Clicca per ingrandire',
    closePreview: 'Chiudi anteprima',
  },
}
