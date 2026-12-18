import type { Locale } from './types'

export interface ReportPageCopy {
  eyebrow: string
  title: string
  subtitle: string
  imeiLabel: string
  imeiPlaceholder: string
  imeiError: string
  snLabel: string
  snPlaceholder: string
  snError: string
  submitBtn: string
  submittingBtn: string
  clearBtn: string
  securityHint: string
  iosOnlyHint: string
  apiCta: string
  notFoundTitle: string
  notFoundBody: string
  errorTitle: string
  gradeLabel: string
  completedAtLabel: string
  remarkLabel: string
  noRemark: string
  deviceInfoLabel: string
  statsTotal: string
  statsPass: string
  statsFail: string
  statsInspected: string
  filterAll: string
  filterFail: string
  filterPass: string
  filterInspected: string
  copySummary: string
  copyJson: string
  copied: string
  showRawJson: string
  hideRawJson: string
  statusLabels: Record<string, string>
  itemsTitle: string
  noFilteredItems: string
  exportPdf: string
  statsSkipped: string
  filterSkipped: string
  basicInfoTitle: string
  deviceFields: {
    model: string
    modelNumber: string
    region: string
    regulatoryModel: string
    storage: string
    color: string
    battery: string
    cycles: string
    iosVersion: string
  }
  securityTitle: string
  securityDisclaimer: string
  icloudLabel: string
  mdmLabel: string
  oemLabel: string
  securityStatus: {
    ok: string
    icloudAssociated: string
    icloudNotAssociated: string
    mdmDetected: string
    mdmNotFound: string
    mdmIncomplete: string
    mdmFailed: string
    oemMatch: string
    oemMismatch: string
    oemAbnormal: string
    oemRepaired: string
    oemWarning: string
  }
  securitySub: {
    icloudOk: string
    icloudAssociated: string
    mdmOk: string
    mdmDetected: string
    mdmIncomplete: string
    mdmFailed: string
    oemOk: string
    oemIssueCount: string
  }
  mdmDetailsTitle: string
  mdmFields: {
    supervised: string
    profile: string
    unremovable: string
  }
  oemDetailsTitle: string
  oemColumns: {
    part: string
    status: string
    reason: string
    currentSerial: string
    factorySerial: string
  }
  yes: string
  no: string
  unknown: string
  pdfTitle: string
  pdfGeneratedAt: string
  pdfScanToVerify: string
  pdfSource: string
}

export interface ApiPageCopy {
  eyebrow: string
  title: string
  subtitle: string
  tryOnlineBtn: string
  baseUrlLabel: string
  authLabel: string
  authValue: string
  batchLabel: string
  batchValue: string
  step1Title: string
  step1Desc: string
  step2Title: string
  step2Desc: string
  step2Note: string
  step3Title: string
  step3Desc: string
  paramsTitle: string
  paramColName: string
  paramColType: string
  paramColRule: string
  paramColDesc: string
  responseTitle: string
  responseDesc: string
  pythonTitle: string
  pythonSubtitle: string
  installCmdLabel: string
  copyCode: string
  copied: string
}

const zhCnReport: ReportPageCopy = {
  eyebrow: 'QUALITY REPORT LOOKUP',
  title: '质检报告查询',
  subtitle: '输入 15 位 IMEI 与设备序列号（SN），实时查询 Giggle Check 质检等级、备注与逐项检测明细。',
  imeiLabel: 'IMEI（15 位数字）',
  imeiPlaceholder: '例如：350210434528734',
  imeiError: '请输入 15 位纯数字 IMEI',
  snLabel: '序列号 SN（8–20 位字母/数字）',
  snPlaceholder: '例如：LPKQD24QGF',
  snError: '请输入 8–20 位字母或数字序列号',
  submitBtn: '查询质检报告',
  submittingBtn: '正在查询…',
  clearBtn: '清空',
  securityHint: '为防止遍历设备数据，查询需同时校验 IMEI 与序列号，请求参数经 RSA 公钥加密传输。',
  iosOnlyHint: '仅支持查询使用 iOS 质检软件（Giggle Check）并已提交报告的质检报告。',
  apiCta: '需要程序批量查询？查看 API 与 Python 用例',
  notFoundTitle: '未查到质检报告',
  notFoundBody: '请核对 IMEI 与序列号是否匹配，或确认该设备已通过 Giggle Check 完成并上传质检报告。',
  errorTitle: '查询失败',
  gradeLabel: '质检等级',
  completedAtLabel: '完成时间',
  remarkLabel: '质检备注',
  noRemark: '无备注',
  deviceInfoLabel: '设备信息',
  statsTotal: '总项目',
  statsPass: '通过',
  statsFail: '异常',
  statsInspected: '已检',
  filterAll: '全部',
  filterFail: '仅看异常',
  filterPass: '通过',
  filterInspected: '外观/已检',
  copySummary: '复制摘要',
  copyJson: '复制 JSON',
  copied: '已复制',
  showRawJson: '展开原始 JSON',
  hideRawJson: '收起原始 JSON',
  statusLabels: {
    pass: '通过',
    fail: '失败',
    skip: '跳过',
    pending: '待检',
    inspected: '已检查',
  },
  itemsTitle: '逐项检测明细',
  noFilteredItems: '当前筛选条件下没有检测项。',
  exportPdf: '导出 PDF',
  statsSkipped: '跳过',
  filterSkipped: '已跳过',
  basicInfoTitle: '手机基本信息',
  deviceFields: {
    model: '机型',
    modelNumber: '型号',
    region: '版本',
    regulatoryModel: '监管型号',
    storage: '容量',
    color: '颜色',
    battery: '电池健康',
    cycles: '循环次数',
    iosVersion: 'iOS 版本',
  },
  securityTitle: '安全与原装校验',
  securityDisclaimer: '以上状态基于本次已提交的检测记录；无异常或未上报记录默认显示为 OK。',
  icloudLabel: 'iCloud / 查找',
  mdmLabel: 'MDM 监管',
  oemLabel: 'OEM 原装零件',
  securityStatus: {
    ok: 'OK',
    icloudAssociated: '已关联',
    icloudNotAssociated: 'OK',
    mdmDetected: '检测到',
    mdmNotFound: 'OK',
    mdmIncomplete: '检测不完整',
    mdmFailed: '检测失败',
    oemMatch: 'OK',
    oemMismatch: '不一致',
    oemAbnormal: '异常',
    oemRepaired: '已维修',
    oemWarning: '待复核',
  },
  securitySub: {
    icloudOk: '无激活锁或关联记录',
    icloudAssociated: '检测到已关联 Apple 账户（查找）',
    mdmOk: '未发现监管或描述文件',
    mdmDetected: '检测到企业监管或 MDM 描述文件',
    mdmIncomplete: '部分 MDM 检测项未返回结果',
    mdmFailed: 'MDM 检测未能完成',
    oemOk: '全部原装 / 无异常零件记录',
    oemIssueCount: '发现 {count} 项异常或维修记录',
  },
  mdmDetailsTitle: 'MDM 检测详情',
  mdmFields: {
    supervised: '设备监管',
    profile: 'MDM 描述文件',
    unremovable: '不可移除 MDM',
  },
  oemDetailsTitle: 'OEM 零件明细',
  oemColumns: {
    part: '零件',
    status: '状态',
    reason: '说明',
    currentSerial: '当前序列号',
    factorySerial: '出厂序列号',
  },
  yes: '是',
  no: '否',
  unknown: '未知',
  pdfTitle: '设备质检报告',
  pdfGeneratedAt: '导出时间',
  pdfScanToVerify: '扫码在线核验',
  pdfSource: '数据来源',
}

const zhTwReport: ReportPageCopy = {
  ...zhCnReport,
  title: '質檢報告查詢',
  subtitle: '輸入 15 位 IMEI 與裝置序號（SN），即時查詢 Giggle Check 質檢等級、備註與逐項檢測明細。',
  imeiLabel: 'IMEI（15 位數字）',
  imeiPlaceholder: '例如：350210434528734',
  imeiError: '請輸入 15 位純數字 IMEI',
  snLabel: '序號 SN（8–20 位英數字）',
  snPlaceholder: '例如：LPKQD24QGF',
  snError: '請輸入 8–20 位英文字母或數字序號',
  submitBtn: '查詢質檢報告',
  submittingBtn: '正在查詢…',
  clearBtn: '清除',
  securityHint: '為防止遍歷裝置資料，查詢需同時驗證 IMEI 與序號，請求參數經 RSA 公鑰加密傳輸。',
  iosOnlyHint: '僅支援查詢使用 iOS 質檢軟體（Giggle Check）並已提交報告的質檢報告。',
  apiCta: '需要程式批次查詢？查看 API 與 Python 範例',
  notFoundTitle: '查無質檢報告',
  notFoundBody: '請核對 IMEI 與序號是否相符，或確認該裝置已透過 Giggle Check 上傳質檢報告。',
  errorTitle: '查詢失敗',
  gradeLabel: '質檢等級',
  completedAtLabel: '完成時間',
  remarkLabel: '質檢備註',
  noRemark: '無備註',
  deviceInfoLabel: '裝置資訊',
  statsTotal: '總項目',
  statsPass: '通過',
  statsFail: '異常',
  statsInspected: '已檢',
  filterAll: '全部',
  filterFail: '僅看異常',
  filterPass: '通過',
  filterInspected: '外觀/已檢',
  copySummary: '複製摘要',
  copyJson: '複製 JSON',
  copied: '已複製',
  showRawJson: '展開原始 JSON',
  hideRawJson: '收合原始 JSON',
  statusLabels: {
    pass: '通過',
    fail: '失敗',
    skip: '略過',
    pending: '待檢',
    inspected: '已檢查',
  },
  itemsTitle: '逐項檢測明細',
  noFilteredItems: '目前篩選條件下沒有檢測項目。',
  exportPdf: '匯出 PDF',
  statsSkipped: '略過',
  filterSkipped: '已略過',
  basicInfoTitle: '手機基本資訊',
  deviceFields: {
    model: '機型',
    modelNumber: '型號',
    region: '版本',
    regulatoryModel: '監管型號',
    storage: '容量',
    color: '顏色',
    battery: '電池健康度',
    cycles: '循環次數',
    iosVersion: 'iOS 版本',
  },
  securityTitle: '安全與原廠零件驗證',
  securityDisclaimer: '以上狀態依據本次已提交的檢測記錄；無異常或未回報記錄預設顯示為 OK。',
  icloudLabel: 'iCloud / 尋找',
  mdmLabel: 'MDM 監管',
  oemLabel: 'OEM 原廠零件',
  securityStatus: {
    ok: 'OK',
    icloudAssociated: '已關聯',
    icloudNotAssociated: 'OK',
    mdmDetected: '已偵測',
    mdmNotFound: 'OK',
    mdmIncomplete: '檢測不完整',
    mdmFailed: '檢測失敗',
    oemMatch: 'OK',
    oemMismatch: '不一致',
    oemAbnormal: '異常',
    oemRepaired: '已維修',
    oemWarning: '待覆核',
  },
  securitySub: {
    icloudOk: '無啟用鎖定或關聯記錄',
    icloudAssociated: '偵測到已關聯 Apple 帳號（尋找）',
    mdmOk: '未發現監管或描述檔',
    mdmDetected: '偵測到企業監管或 MDM 描述檔',
    mdmIncomplete: '部分 MDM 檢測項目未回傳結果',
    mdmFailed: 'MDM 檢測未能完成',
    oemOk: '全部原廠 / 無異常零件記錄',
    oemIssueCount: '發現 {count} 項異常或維修記錄',
  },
  mdmDetailsTitle: 'MDM 檢測詳情',
  mdmFields: {
    supervised: '裝置監管',
    profile: 'MDM 描述檔',
    unremovable: '不可移除 MDM',
  },
  oemDetailsTitle: 'OEM 零件明細',
  oemColumns: {
    part: '零件',
    status: '狀態',
    reason: '說明',
    currentSerial: '目前序號',
    factorySerial: '出廠序號',
  },
  yes: '是',
  no: '否',
  unknown: '未知',
  pdfTitle: '裝置質檢報告',
  pdfGeneratedAt: '匯出時間',
  pdfScanToVerify: '掃碼線上核驗',
  pdfSource: '資料來源',
}

const enReport: ReportPageCopy = {
  eyebrow: 'QUALITY REPORT LOOKUP',
  title: 'Inspection Report Lookup',
  subtitle:
    'Enter a 15-digit IMEI and serial number (SN) to fetch the latest Giggle Check grade, remarks, and item-by-item results.',
  imeiLabel: 'IMEI (15 digits)',
  imeiPlaceholder: 'e.g. 350210434528734',
  imeiError: 'Enter a valid 15-digit numeric IMEI',
  snLabel: 'Serial Number (8–20 alphanumeric)',
  snPlaceholder: 'e.g. LPKQD24QGF',
  snError: 'Enter an 8–20 character alphanumeric serial number',
  submitBtn: 'Look Up Report',
  submittingBtn: 'Looking up…',
  clearBtn: 'Clear',
  securityHint:
    'Both IMEI and serial number are required to prevent enumeration. Payloads are encrypted with the ERP RSA public key.',
  iosOnlyHint:
    'Only inspection reports completed and submitted from the iOS app (Giggle Check) can be looked up.',
  apiCta: 'Integrating in code? View API & Python example',
  notFoundTitle: 'No inspection report found',
  notFoundBody:
    'Verify that the IMEI and serial number match, and confirm the report has been uploaded from Giggle Check.',
  errorTitle: 'Lookup failed',
  gradeLabel: 'Grade',
  completedAtLabel: 'Completed At',
  remarkLabel: 'Remarks',
  noRemark: 'No remarks',
  deviceInfoLabel: 'Device Info',
  statsTotal: 'Total',
  statsPass: 'Passed',
  statsFail: 'Failed',
  statsInspected: 'Inspected',
  filterAll: 'All',
  filterFail: 'Failed only',
  filterPass: 'Passed',
  filterInspected: 'Cosmetic / Inspected',
  copySummary: 'Copy summary',
  copyJson: 'Copy JSON',
  copied: 'Copied',
  showRawJson: 'Show raw JSON',
  hideRawJson: 'Hide raw JSON',
  statusLabels: {
    pass: 'Passed',
    fail: 'Failed',
    skip: 'Skipped',
    pending: 'Pending',
    inspected: 'Inspected',
  },
  itemsTitle: 'Inspection Details',
  noFilteredItems: 'No items match the current filter.',
  exportPdf: 'Export PDF',
  statsSkipped: 'Skipped',
  filterSkipped: 'Skipped',
  basicInfoTitle: 'Device Information',
  deviceFields: {
    model: 'Model',
    modelNumber: 'Model Number',
    region: 'Region',
    regulatoryModel: 'Regulatory Model',
    storage: 'Storage',
    color: 'Color',
    battery: 'Battery Health',
    cycles: 'Cycle Count',
    iosVersion: 'iOS Version',
  },
  securityTitle: 'Security & Parts Verification',
  securityDisclaimer:
    'Statuses reflect the submitted inspection record. Items without reported flags are shown as OK.',
  icloudLabel: 'iCloud / Find My',
  mdmLabel: 'MDM Lock',
  oemLabel: 'OEM Parts',
  securityStatus: {
    ok: 'OK',
    icloudAssociated: 'ON',
    icloudNotAssociated: 'OK',
    mdmDetected: 'Detected',
    mdmNotFound: 'OK',
    mdmIncomplete: 'Incomplete',
    mdmFailed: 'Check Failed',
    oemMatch: 'OK',
    oemMismatch: 'Mismatch',
    oemAbnormal: 'Abnormal',
    oemRepaired: 'Repaired',
    oemWarning: 'Review',
  },
  securitySub: {
    icloudOk: 'No Find My or Activation Lock found',
    icloudAssociated: 'Associated with an Apple Account (Find My)',
    mdmOk: 'No supervision or MDM profile found',
    mdmDetected: 'Remote management or MDM profile detected',
    mdmIncomplete: 'Some MDM checks did not return a result',
    mdmFailed: 'MDM check could not be completed',
    oemOk: 'All parts original / no issues reported',
    oemIssueCount: '{count} part(s) flagged or repaired',
  },
  mdmDetailsTitle: 'MDM Details',
  mdmFields: {
    supervised: 'Supervised',
    profile: 'MDM Profile',
    unremovable: 'Unremovable MDM',
  },
  oemDetailsTitle: 'OEM Parts Breakdown',
  oemColumns: {
    part: 'Part',
    status: 'Status',
    reason: 'Notes',
    currentSerial: 'Current Serial',
    factorySerial: 'Factory Serial',
  },
  yes: 'Yes',
  no: 'No',
  unknown: 'Unknown',
  pdfTitle: 'Device Inspection Report',
  pdfGeneratedAt: 'Generated',
  pdfScanToVerify: 'Scan to verify',
  pdfSource: 'Source',
}

const zhCnApi: ApiPageCopy = {
  eyebrow: 'DEVELOPER API',
  title: '质检报告查询 API',
  subtitle:
    '免登录只读接口，与桌面端使用同一套 RSA 公钥加密协议，支持单台与批量查询 Giggle Check 质检结果。',
  tryOnlineBtn: '前往在线查询',
  baseUrlLabel: '接口域名',
  authLabel: '认证方式',
  authValue: '免登录 · RSA PKCS#1 v1.5 加密 + 毫秒时间戳',
  batchLabel: '批量建议',
  batchValue: '单次最多 200 台，按请求顺序返回（未命中返回 null）',
  step1Title: '1. 获取 RSA 公钥',
  step1Desc: '请求公开接口获取 PEM 格式的 2048 位 RSA 公钥，客户端可在内存中缓存复用。',
  step2Title: '2. 构造明文并分段加密',
  step2Desc:
    '将设备列表与当前毫秒时间戳序列化为 JSON，按 128 字节分块使用 RSA PKCS#1 v1.5 加密后拼接并做 Base64 编码。',
  step2Note:
    '注意：设备数组中的 IMEI 字段名为 "ime"（不是 "imei"），序列号字段名为 "sn"；timestamp 需为当前毫秒级 Unix 时间戳（允许与服务端时钟偏差 ≤ 10 秒）。',
  step3Title: '3. 调用质检报告查询接口',
  step3Desc: '将 Base64 密文放入 JSON Body 的 data 字段，POST 到查询接口即可按顺序获取结果数组。',
  paramsTitle: '明文请求参数说明',
  paramColName: '字段',
  paramColType: '类型',
  paramColRule: '校验规则',
  paramColDesc: '说明',
  responseTitle: '响应格式示例',
  responseDesc:
    'data 为与请求 devices 等长的数组：查到报告时返回对象，未查到时对应位置为 null。',
  pythonTitle: 'Python 完整使用用例',
  pythonSubtitle:
    '以下脚本与桌面客户端采用完全一致的加密与请求逻辑，安装依赖后替换 IMEI 与 SN 即可直接运行。',
  installCmdLabel: '安装依赖',
  copyCode: '复制代码',
  copied: '已复制',
}

const zhTwApi: ApiPageCopy = {
  ...zhCnApi,
  title: '質檢報告查詢 API',
  subtitle:
    '免登入唯讀介面，與桌面端採用相同的 RSA 公鑰加密協定，支援單台與批次查詢 Giggle Check 質檢結果。',
  tryOnlineBtn: '前往線上查詢',
  baseUrlLabel: '介面網域',
  authLabel: '驗證方式',
  authValue: '免登入 · RSA PKCS#1 v1.5 加密 + 毫秒時間戳',
  batchLabel: '批次建議',
  batchValue: '單次最多 200 台，依請求順序回傳（未命中為 null）',
  step1Title: '1. 取得 RSA 公鑰',
  step1Desc: '呼叫公開介面取得 PEM 格式的 2048 位元 RSA 公鑰，用戶端可快取重複使用。',
  step2Title: '2. 組合明文並分段加密',
  step2Desc:
    '將裝置清單與目前毫秒時間戳序列化為 JSON，以 128 位元組分塊使用 RSA PKCS#1 v1.5 加密後拼接並做 Base64 編碼。',
  step2Note:
    '注意：裝置陣列中的 IMEI 欄位名為 "ime"（不是 "imei"），序號欄位名為 "sn"；timestamp 需為目前毫秒級 Unix 時間戳。',
  step3Title: '3. 呼叫質檢報告查詢介面',
  step3Desc: '將 Base64 密文放入 JSON Body 的 data 欄位，POST 到查詢介面即可依序取得結果陣列。',
  paramsTitle: '明文請求參數說明',
  paramColName: '欄位',
  paramColType: '型別',
  paramColRule: '驗證規則',
  paramColDesc: '說明',
  responseTitle: '回應格式範例',
  responseDesc: 'data 與請求 devices 等長：查到報告回傳物件，未查到則為 null。',
  pythonTitle: 'Python 完整使用範例',
  pythonSubtitle: '以下腳本與桌面用戶端採用完全一致的加密與請求邏輯，安裝相依套件後即可直接執行。',
  installCmdLabel: '安裝相依套件',
  copyCode: '複製程式碼',
  copied: '已複製',
}

const enApi: ApiPageCopy = {
  eyebrow: 'DEVELOPER API',
  title: 'Inspection Report API',
  subtitle:
    'Public read-only endpoint using the same RSA public-key encryption protocol as the desktop client. Supports single and batch lookups.',
  tryOnlineBtn: 'Try Online Lookup',
  baseUrlLabel: 'Base URL',
  authLabel: 'Authentication',
  authValue: 'No login · RSA PKCS#1 v1.5 encryption + millisecond timestamp',
  batchLabel: 'Batch Size',
  batchValue: 'Up to 200 devices per call; results preserve request order (null if not found)',
  step1Title: '1. Fetch the RSA Public Key',
  step1Desc:
    'Retrieve the 2048-bit PEM public key from the public endpoint. You may cache it in memory across requests.',
  step2Title: '2. Build & Encrypt the Payload',
  step2Desc:
    'Serialize the devices array and current millisecond timestamp to JSON, split UTF-8 bytes into 128-byte chunks, encrypt each chunk with RSA PKCS#1 v1.5, concatenate, and Base64-encode.',
  step2Note:
    'Note: the IMEI field key is "ime" (not "imei"), and serial number is "sn". timestamp must be current Unix time in milliseconds (within ±10 seconds of server time).',
  step3Title: '3. Query Inspection Reports',
  step3Desc:
    'POST the Base64 ciphertext inside {"data": "..."} to receive a position-aligned list of report objects.',
  paramsTitle: 'Plaintext Payload Schema',
  paramColName: 'Field',
  paramColType: 'Type',
  paramColRule: 'Validation',
  paramColDesc: 'Description',
  responseTitle: 'Response Example',
  responseDesc:
    'data is an array with the same length and order as devices; missing devices return null.',
  pythonTitle: 'Python Usage Example',
  pythonSubtitle:
    'Matches the desktop client implementation. Install requests & cryptography, replace the IMEI/SN values, and run.',
  installCmdLabel: 'Install dependencies',
  copyCode: 'Copy code',
  copied: 'Copied',
}

const jaReport: ReportPageCopy = {
  eyebrow: 'QUALITY REPORT LOOKUP',
  title: '検品レポート照会',
  subtitle:
    '15桁のIMEIとシリアル番号（SN）を入力すると、Giggle Checkのグレード判定・備考・項目別検査結果を確認できます。',
  imeiLabel: 'IMEI（15桁の数字）',
  imeiPlaceholder: '例：350210434528734',
  imeiError: '15桁の半角数字でIMEIを入力してください',
  snLabel: 'シリアル番号 SN（英数字 8〜20桁）',
  snPlaceholder: '例：LPKQD24QGF',
  snError: '8〜20桁の半角英数字でシリアル番号を入力してください',
  submitBtn: 'レポートを照会',
  submittingBtn: '照会中…',
  clearBtn: 'クリア',
  securityHint:
    '不正な総当たり照会を防ぐため、IMEIとシリアル番号の両方が必要です。送信データはRSA公開鍵で暗号化されます。',
  iosOnlyHint:
    'iOSアプリ（Giggle Check）で検査を完了し送信済みのレポートのみ照会できます。',
  apiCta: 'システム連携が必要ですか？API仕様とPythonサンプルを見る',
  notFoundTitle: '検品レポートが見つかりませんでした',
  notFoundBody:
    'IMEIとシリアル番号の組み合わせに誤りがないか、およびGiggle Checkからレポートがアップロード済みかご確認ください。',
  errorTitle: '照会に失敗しました',
  gradeLabel: 'グレード',
  completedAtLabel: '完了日時',
  remarkLabel: '備考',
  noRemark: '備考なし',
  deviceInfoLabel: '端末情報',
  statsTotal: '合計',
  statsPass: '合格',
  statsFail: '異常',
  statsInspected: '確認済',
  filterAll: 'すべて',
  filterFail: '異常のみ',
  filterPass: '合格',
  filterInspected: '外観・確認済',
  copySummary: '要約をコピー',
  copyJson: 'JSONをコピー',
  copied: 'コピー済み',
  showRawJson: '生JSONを表示',
  hideRawJson: '生JSONを非表示',
  statusLabels: {
    pass: '合格',
    fail: '異常',
    skip: 'スキップ',
    pending: '未検査',
    inspected: '確認済',
  },
  itemsTitle: '項目別の検査結果',
  noFilteredItems: '現在の絞り込み条件に一致する項目はありません。',
  exportPdf: 'PDF を出力',
  statsSkipped: 'スキップ',
  filterSkipped: 'スキップ',
  basicInfoTitle: '端末の基本情報',
  deviceFields: {
    model: '機種',
    modelNumber: 'モデル番号',
    region: '販売地域',
    regulatoryModel: '規制上のモデル',
    storage: '容量',
    color: 'カラー',
    battery: 'バッテリー最大容量',
    cycles: '充放電回数',
    iosVersion: 'iOS バージョン',
  },
  securityTitle: 'セキュリティ・純正パーツ確認',
  securityDisclaimer:
    '上記は提出済みの検査記録に基づきます。異常や報告がない項目は OK と表示されます。',
  icloudLabel: 'iCloud / 探す',
  mdmLabel: 'MDM 管理',
  oemLabel: 'OEM 純正パーツ',
  securityStatus: {
    ok: 'OK',
    icloudAssociated: 'オン',
    icloudNotAssociated: 'OK',
    mdmDetected: '検出あり',
    mdmNotFound: 'OK',
    mdmIncomplete: '確認未完了',
    mdmFailed: '確認失敗',
    oemMatch: 'OK',
    oemMismatch: '不一致',
    oemAbnormal: '異常',
    oemRepaired: '修理履歴',
    oemWarning: '要確認',
  },
  securitySub: {
    icloudOk: 'アクティベーションロックの記録なし',
    icloudAssociated: 'Apple Account（「探す」）に紐付け済み',
    mdmOk: '監視・MDM プロファイルなし',
    mdmDetected: 'リモート管理または MDM プロファイルを検出',
    mdmIncomplete: '一部の MDM 確認結果が未取得です',
    mdmFailed: 'MDM の確認を完了できませんでした',
    oemOk: '純正パーツ・異常の記録なし',
    oemIssueCount: '{count} 件の異常または修理履歴あり',
  },
  mdmDetailsTitle: 'MDM 確認の詳細',
  mdmFields: {
    supervised: '監視状態',
    profile: 'MDM プロファイル',
    unremovable: '削除不可 MDM',
  },
  oemDetailsTitle: 'OEM パーツ明細',
  oemColumns: {
    part: 'パーツ',
    status: '状態',
    reason: '備考',
    currentSerial: '現在のシリアル',
    factorySerial: '出荷時シリアル',
  },
  yes: 'はい',
  no: 'いいえ',
  unknown: '不明',
  pdfTitle: '端末品質検査レポート',
  pdfGeneratedAt: '出力日時',
  pdfScanToVerify: 'QR でオンライン確認',
  pdfSource: '参照元',
}

const frReport: ReportPageCopy = {
  eyebrow: 'QUALITY REPORT LOOKUP',
  title: 'Consultation de rapport d’inspection',
  subtitle:
    'Saisissez l’IMEI à 15 chiffres et le numéro de série (SN) pour consulter le grade Giggle Check, les remarques et le détail des tests.',
  imeiLabel: 'IMEI (15 chiffres)',
  imeiPlaceholder: 'ex. 350210434528734',
  imeiError: 'Veuillez saisir un IMEI numérique valide à 15 chiffres',
  snLabel: 'Numéro de série (8 à 20 caractères alphanumériques)',
  snPlaceholder: 'ex. LPKQD24QGF',
  snError: 'Veuillez saisir un numéro de série de 8 à 20 caractères alphanumériques',
  submitBtn: 'Consulter le rapport',
  submittingBtn: 'Recherche…',
  clearBtn: 'Effacer',
  securityHint:
    'L’IMEI et le numéro de série sont tous deux requis pour éviter toute énumération. Les requêtes sont chiffrées via la clé publique RSA de l’ERP.',
  iosOnlyHint:
    'Seuls les rapports finalisés et envoyés depuis l’application iOS (Giggle Check) sont consultables.',
  apiCta: 'Besoin d’une intégration ? Voir l’API et l’exemple Python',
  notFoundTitle: 'Aucun rapport trouvé',
  notFoundBody:
    'Vérifiez la concordance entre l’IMEI et le numéro de série, et assurez-vous que le rapport a bien été transmis depuis Giggle Check.',
  errorTitle: 'Échec de la recherche',
  gradeLabel: 'Grade',
  completedAtLabel: 'Terminé le',
  remarkLabel: 'Remarques',
  noRemark: 'Aucune remarque',
  deviceInfoLabel: 'Informations appareil',
  statsTotal: 'Total',
  statsPass: 'Réussis',
  statsFail: 'Échoués',
  statsInspected: 'Inspectés',
  filterAll: 'Tous',
  filterFail: 'Échecs uniquement',
  filterPass: 'Réussis',
  filterInspected: 'Esthétique / Inspectés',
  copySummary: 'Copier le résumé',
  copyJson: 'Copier le JSON',
  copied: 'Copié',
  showRawJson: 'Afficher le JSON brut',
  hideRawJson: 'Masquer le JSON brut',
  statusLabels: {
    pass: 'Réussi',
    fail: 'Échoué',
    skip: 'Ignoré',
    pending: 'En attente',
    inspected: 'Inspecté',
  },
  itemsTitle: 'Détail des points de contrôle',
  noFilteredItems: 'Aucun élément ne correspond au filtre actuel.',
  exportPdf: 'Exporter en PDF',
  statsSkipped: 'Ignorés',
  filterSkipped: 'Ignorés',
  basicInfoTitle: 'Informations de l’appareil',
  deviceFields: {
    model: 'Modèle',
    modelNumber: 'Référence',
    region: 'Région',
    regulatoryModel: 'Modèle réglementaire',
    storage: 'Stockage',
    color: 'Couleur',
    battery: 'État batterie',
    cycles: 'Cycles',
    iosVersion: 'Version iOS',
  },
  securityTitle: 'Sécurité et pièces d’origine',
  securityDisclaimer:
    'Les statuts reflètent le rapport soumis. Sans anomalie signalée, l’élément est affiché comme OK.',
  icloudLabel: 'iCloud / Localiser',
  mdmLabel: 'Verrouillage MDM',
  oemLabel: 'Pièces OEM',
  securityStatus: {
    ok: 'OK',
    icloudAssociated: 'Activé',
    icloudNotAssociated: 'OK',
    mdmDetected: 'Détecté',
    mdmNotFound: 'OK',
    mdmIncomplete: 'Incomplet',
    mdmFailed: 'Échec',
    oemMatch: 'OK',
    oemMismatch: 'Différent',
    oemAbnormal: 'Anomalie',
    oemRepaired: 'Réparé',
    oemWarning: 'À vérifier',
  },
  securitySub: {
    icloudOk: 'Aucun verrouillage d’activation détecté',
    icloudAssociated: 'Associé à un compte Apple (Localiser)',
    mdmOk: 'Aucune supervision ni profil MDM détecté',
    mdmDetected: 'Gestion à distance ou profil MDM détecté',
    mdmIncomplete: 'Certaines vérifications MDM sont incomplètes',
    mdmFailed: 'Impossible de terminer la vérification MDM',
    oemOk: 'Pièces d’origine / aucune anomalie signalée',
    oemIssueCount: '{count} pièce(s) signalée(s) ou réparée(s)',
  },
  mdmDetailsTitle: 'Détails MDM',
  mdmFields: {
    supervised: 'Supervisé',
    profile: 'Profil MDM',
    unremovable: 'MDM non supprimable',
  },
  oemDetailsTitle: 'Détail des pièces OEM',
  oemColumns: {
    part: 'Pièce',
    status: 'Statut',
    reason: 'Remarque',
    currentSerial: 'N° série actuel',
    factorySerial: 'N° série d’usine',
  },
  yes: 'Oui',
  no: 'Non',
  unknown: 'Inconnu',
  pdfTitle: 'Rapport d’inspection',
  pdfGeneratedAt: 'Généré le',
  pdfScanToVerify: 'Scanner pour vérifier',
  pdfSource: 'Source',
}

const esReport: ReportPageCopy = {
  eyebrow: 'QUALITY REPORT LOOKUP',
  title: 'Consulta de informes de inspección',
  subtitle:
    'Ingresa el IMEI de 15 dígitos y el número de serie (SN) para consultar el grado de Giggle Check, observaciones y resultados detallados.',
  imeiLabel: 'IMEI (15 dígitos)',
  imeiPlaceholder: 'p. ej., 350210434528734',
  imeiError: 'Ingresa un IMEI numérico válido de 15 dígitos',
  snLabel: 'Número de serie (8–20 caracteres alfanuméricos)',
  snPlaceholder: 'p. ej., LPKQD24QGF',
  snError: 'Ingresa un número de serie alfanumérico de 8 a 20 caracteres',
  submitBtn: 'Consultar informe',
  submittingBtn: 'Consultando…',
  clearBtn: 'Limpiar',
  securityHint:
    'Se requieren tanto el IMEI como el número de serie para evitar consultas masivas no autorizadas. La solicitud se cifra con la clave pública RSA del ERP.',
  iosOnlyHint:
    'Solo se pueden consultar informes completados y enviados desde la app de iOS (Giggle Check).',
  apiCta: '¿Necesitas integrarlo por código? Ver API y ejemplo en Python',
  notFoundTitle: 'No se encontró ningún informe',
  notFoundBody:
    'Verifica que el IMEI y el número de serie coincidan y confirma que el informe se haya cargado desde Giggle Check.',
  errorTitle: 'Error en la consulta',
  gradeLabel: 'Grado',
  completedAtLabel: 'Completado el',
  remarkLabel: 'Observaciones',
  noRemark: 'Sin observaciones',
  deviceInfoLabel: 'Información del dispositivo',
  statsTotal: 'Total',
  statsPass: 'Aprobados',
  statsFail: 'Fallidos',
  statsInspected: 'Revisados',
  filterAll: 'Todos',
  filterFail: 'Solo fallidos',
  filterPass: 'Aprobados',
  filterInspected: 'Estética / Revisados',
  copySummary: 'Copiar resumen',
  copyJson: 'Copiar JSON',
  copied: 'Copiado',
  showRawJson: 'Mostrar JSON sin procesar',
  hideRawJson: 'Ocultar JSON sin procesar',
  statusLabels: {
    pass: 'Aprobado',
    fail: 'Fallido',
    skip: 'Omitido',
    pending: 'Pendiente',
    inspected: 'Revisado',
  },
  itemsTitle: 'Detalle de la inspección',
  noFilteredItems: 'Ningún elemento coincide con el filtro actual.',
  exportPdf: 'Exportar PDF',
  statsSkipped: 'Omitidos',
  filterSkipped: 'Omitidos',
  basicInfoTitle: 'Información del dispositivo',
  deviceFields: {
    model: 'Modelo',
    modelNumber: 'Número de modelo',
    region: 'Región',
    regulatoryModel: 'Modelo regulatorio',
    storage: 'Almacenamiento',
    color: 'Color',
    battery: 'Salud de batería',
    cycles: 'Ciclos',
    iosVersion: 'Versión iOS',
  },
  securityTitle: 'Seguridad y piezas originales',
  securityDisclaimer:
    'Los estados reflejan el informe enviado. Si no hay incidencias registradas, se muestran como OK.',
  icloudLabel: 'iCloud / Buscar',
  mdmLabel: 'Bloqueo MDM',
  oemLabel: 'Piezas OEM',
  securityStatus: {
    ok: 'OK',
    icloudAssociated: 'Activado',
    icloudNotAssociated: 'OK',
    mdmDetected: 'Detectado',
    mdmNotFound: 'OK',
    mdmIncomplete: 'Incompleto',
    mdmFailed: 'Error',
    oemMatch: 'OK',
    oemMismatch: 'No coincide',
    oemAbnormal: 'Anomalía',
    oemRepaired: 'Reparado',
    oemWarning: 'Revisar',
  },
  securitySub: {
    icloudOk: 'Sin bloqueo de activación registrado',
    icloudAssociated: 'Asociado a una cuenta de Apple (Buscar)',
    mdmOk: 'Sin supervisión ni perfil MDM detectado',
    mdmDetected: 'Se detectó gestión remota o perfil MDM',
    mdmIncomplete: 'Algunas comprobaciones MDM quedaron incompletas',
    mdmFailed: 'No se pudo completar la comprobación MDM',
    oemOk: 'Piezas originales / sin anomalías registradas',
    oemIssueCount: '{count} pieza(s) con alerta o reparación',
  },
  mdmDetailsTitle: 'Detalles de MDM',
  mdmFields: {
    supervised: 'Supervisado',
    profile: 'Perfil MDM',
    unremovable: 'MDM no extraíble',
  },
  oemDetailsTitle: 'Desglose de piezas OEM',
  oemColumns: {
    part: 'Pieza',
    status: 'Estado',
    reason: 'Notas',
    currentSerial: 'Serie actual',
    factorySerial: 'Serie de fábrica',
  },
  yes: 'Sí',
  no: 'No',
  unknown: 'Desconocido',
  pdfTitle: 'Informe de inspección',
  pdfGeneratedAt: 'Generado',
  pdfScanToVerify: 'Escanear para verificar',
  pdfSource: 'Fuente',
}

const itReport: ReportPageCopy = {
  eyebrow: 'QUALITY REPORT LOOKUP',
  title: 'Ricerca report di ispezione',
  subtitle:
    'Inserisci l’IMEI a 15 cifre e il numero di serie (SN) per consultare grado Giggle Check, note e risultati dettagliati.',
  imeiLabel: 'IMEI (15 cifre)',
  imeiPlaceholder: 'es. 350210434528734',
  imeiError: 'Inserisci un IMEI numerico valido di 15 cifre',
  snLabel: 'Numero di serie (8–20 caratteri alfanumerici)',
  snPlaceholder: 'es. LPKQD24QGF',
  snError: 'Inserisci un numero di serie alfanumerico tra 8 e 20 caratteri',
  submitBtn: 'Cerca report',
  submittingBtn: 'Ricerca in corso…',
  clearBtn: 'Pulisci',
  securityHint:
    'Sono richiesti sia l’IMEI sia il numero di serie per prevenire accessi non autorizzati. I dati sono cifrati con la chiave pubblica RSA dell’ERP.',
  iosOnlyHint:
    'Sono consultabili solo i report completati e caricati dall’app iOS (Giggle Check).',
  apiCta: 'Vuoi integrarlo via codice? Vedi API ed esempio Python',
  notFoundTitle: 'Nessun report trovato',
  notFoundBody:
    'Verifica che IMEI e numero di serie corrispondano e che il report sia stato caricato da Giggle Check.',
  errorTitle: 'Ricerca non riuscita',
  gradeLabel: 'Grado',
  completedAtLabel: 'Completato il',
  remarkLabel: 'Note',
  noRemark: 'Nessuna nota',
  deviceInfoLabel: 'Dati dispositivo',
  statsTotal: 'Totale',
  statsPass: 'Superati',
  statsFail: 'Non superati',
  statsInspected: 'Ispezionati',
  filterAll: 'Tutti',
  filterFail: 'Solo non superati',
  filterPass: 'Superati',
  filterInspected: 'Estetica / Ispezionati',
  copySummary: 'Copia riepilogo',
  copyJson: 'Copia JSON',
  copied: 'Copiato',
  showRawJson: 'Mostra JSON grezzo',
  hideRawJson: 'Nascondi JSON grezzo',
  statusLabels: {
    pass: 'Superato',
    fail: 'Fallito',
    skip: 'Saltato',
    pending: 'In attesa',
    inspected: 'Ispezionato',
  },
  itemsTitle: 'Dettaglio controlli',
  noFilteredItems: 'Nessun elemento corrisponde al filtro selezionato.',
  exportPdf: 'Esporta PDF',
  statsSkipped: 'Saltati',
  filterSkipped: 'Saltati',
  basicInfoTitle: 'Informazioni dispositivo',
  deviceFields: {
    model: 'Modello',
    modelNumber: 'Codice modello',
    region: 'Regione',
    regulatoryModel: 'Modello normativo',
    storage: 'Memoria',
    color: 'Colore',
    battery: 'Stato batteria',
    cycles: 'Cicli',
    iosVersion: 'Versione iOS',
  },
  securityTitle: 'Sicurezza e ricambi originali',
  securityDisclaimer:
    'Gli stati riflettono il rapporto inviato. In assenza di segnalazioni, la voce risulta OK.',
  icloudLabel: 'iCloud / Dov’è',
  mdmLabel: 'Blocco MDM',
  oemLabel: 'Componenti OEM',
  securityStatus: {
    ok: 'OK',
    icloudAssociated: 'Attivo',
    icloudNotAssociated: 'OK',
    mdmDetected: 'Rilevato',
    mdmNotFound: 'OK',
    mdmIncomplete: 'Incompleto',
    mdmFailed: 'Errore',
    oemMatch: 'OK',
    oemMismatch: 'Difforme',
    oemAbnormal: 'Anomalia',
    oemRepaired: 'Riparato',
    oemWarning: 'Da verificare',
  },
  securitySub: {
    icloudOk: 'Nessun blocco attivazione rilevato',
    icloudAssociated: 'Associato a un account Apple (Dov’è)',
    mdmOk: 'Nessuna supervisione o profilo MDM rilevato',
    mdmDetected: 'Rilevata gestione remota o profilo MDM',
    mdmIncomplete: 'Alcuni controlli MDM sono incompleti',
    mdmFailed: 'Impossibile completare il controllo MDM',
    oemOk: 'Componenti originali / nessuna anomalia',
    oemIssueCount: '{count} componente/i segnalato/i o riparato/i',
  },
  mdmDetailsTitle: 'Dettagli MDM',
  mdmFields: {
    supervised: 'Supervisionato',
    profile: 'Profilo MDM',
    unremovable: 'MDM non rimovibile',
  },
  oemDetailsTitle: 'Dettaglio componenti OEM',
  oemColumns: {
    part: 'Componente',
    status: 'Stato',
    reason: 'Note',
    currentSerial: 'Seriale attuale',
    factorySerial: 'Seriale di fabbrica',
  },
  yes: 'Sì',
  no: 'No',
  unknown: 'Sconosciuto',
  pdfTitle: 'Rapporto di ispezione',
  pdfGeneratedAt: 'Generato il',
  pdfScanToVerify: 'Scansiona per verificare',
  pdfSource: 'Fonte',
}

const jaApi: ApiPageCopy = {
  eyebrow: 'DEVELOPER API',
  title: '検品レポート照会 API',
  subtitle:
    'デスクトップクライアントと同じ RSA 公開鍵暗号方式を採用した公開読み取り専用 API です。単体・一括照会の両方に対応します。',
  tryOnlineBtn: 'オンライン照会を試す',
  baseUrlLabel: 'ベース URL',
  authLabel: '認証方式',
  authValue: 'ログイン不要 · RSA PKCS#1 v1.5 暗号化 + ミリ秒タイムスタンプ',
  batchLabel: 'バッチ上限',
  batchValue: '1リクエスト最大 200 台。送信順で返却（未検出は null）',
  step1Title: '1. RSA 公開鍵を取得',
  step1Desc: '公開エンドポイントから 2048-bit PEM 公開鍵を取得します。メモリ上にキャッシュして再利用できます。',
  step2Title: '2. ペイロードを作成し分割暗号化',
  step2Desc:
    '端末リストと現在ミリ秒タイムスタンプを JSON 化し、UTF-8 を 128 バイト単位に分割して RSA PKCS#1 v1.5 暗号化後、結合して Base64 エンコードします。',
  step2Note:
    '注意：IMEI のキー名は "ime"（"imei" ではありません）、シリアル番号は "sn" です。timestamp は現在の Unix ミリ秒（サーバー時刻差 ±10 秒以内）を指定してください。',
  step3Title: '3. 検品レポート API を呼び出す',
  step3Desc: 'Base64 文字列を {"data": "..."} に格納して POST すると、送信順のレポート配列が返ります。',
  paramsTitle: '平文リクエストパラメータ',
  paramColName: 'フィールド',
  paramColType: '型',
  paramColRule: '検証ルール',
  paramColDesc: '説明',
  responseTitle: 'レスポンス例',
  responseDesc: 'data は devices と同じ長さ・順序の配列です。該当なしの要素は null になります。',
  pythonTitle: 'Python 実装サンプル',
  pythonSubtitle: 'デスクトップクライアントと同一の暗号・通信処理です。依存ライブラリを導入し IMEI/SN を差し替えて実行できます。',
  installCmdLabel: '依存パッケージの導入',
  copyCode: 'コードをコピー',
  copied: 'コピー済み',
}

const frApi: ApiPageCopy = {
  eyebrow: 'DEVELOPER API',
  title: 'API de rapports d’inspection',
  subtitle:
    'Endpoint public en lecture seule utilisant le même chiffrement RSA que le client bureau. Prend en charge les requêtes unitaires et par lot.',
  tryOnlineBtn: 'Essayer en ligne',
  baseUrlLabel: 'URL de base',
  authLabel: 'Authentification',
  authValue: 'Sans connexion · RSA PKCS#1 v1.5 + horodatage en millisecondes',
  batchLabel: 'Taille de lot',
  batchValue: 'Jusqu’à 200 appareils par appel ; ordre conservé (null si introuvable)',
  step1Title: '1. Récupérer la clé publique RSA',
  step1Desc: 'Récupérez la clé publique PEM 2048 bits depuis l’endpoint public. Elle peut être mise en cache en mémoire.',
  step2Title: '2. Construire et chiffrer la charge utile',
  step2Desc:
    'Sérialisez la liste des appareils et l’horodatage en millisecondes en JSON, découpez en blocs UTF-8 de 128 octets, chiffrez en RSA PKCS#1 v1.5, concaténez puis encodez en Base64.',
  step2Note:
    'Remarque : la clé du champ IMEI est "ime" (et non "imei") et celle du numéro de série est "sn". timestamp doit être l’heure Unix en millisecondes (±10 s par rapport au serveur).',
  step3Title: '3. Interroger les rapports d’inspection',
  step3Desc: 'Envoyez le texte chiffré Base64 dans {"data": "..."} en POST pour obtenir la liste ordonnée des rapports.',
  paramsTitle: 'Schéma du JSON en clair',
  paramColName: 'Champ',
  paramColType: 'Type',
  paramColRule: 'Validation',
  paramColDesc: 'Description',
  responseTitle: 'Exemple de réponse',
  responseDesc: 'data est un tableau de même longueur et ordre que devices ; les appareils absents renvoient null.',
  pythonTitle: 'Exemple complet en Python',
  pythonSubtitle: 'Identique à l’implémentation du client bureau. Installez requests & cryptography, remplacez l’IMEI/SN et exécutez.',
  installCmdLabel: 'Installer les dépendances',
  copyCode: 'Copier le code',
  copied: 'Copié',
}

const esApi: ApiPageCopy = {
  eyebrow: 'DEVELOPER API',
  title: 'API de informes de inspección',
  subtitle:
    'Endpoint público de solo lectura con el mismo protocolo de cifrado RSA que el cliente de escritorio. Admite consultas individuales y en lote.',
  tryOnlineBtn: 'Probar consulta en línea',
  baseUrlLabel: 'URL base',
  authLabel: 'Autenticación',
  authValue: 'Sin inicio de sesión · Cifrado RSA PKCS#1 v1.5 + marca temporal en ms',
  batchLabel: 'Tamaño de lote',
  batchValue: 'Hasta 200 dispositivos por llamada; conserva el orden (null si no existe)',
  step1Title: '1. Obtener la clave pública RSA',
  step1Desc: 'Solicita la clave pública PEM de 2048 bits en el endpoint público. Puedes guardarla en caché en memoria.',
  step2Title: '2. Construir y cifrar el payload',
  step2Desc:
    'Serializa la lista de dispositivos y el timestamp actual en ms a JSON, divide los bytes UTF-8 en bloques de 128 bytes, cifra cada bloque con RSA PKCS#1 v1.5, concatena y codifica en Base64.',
  step2Note:
    'Nota: el campo IMEI se llama "ime" (no "imei") y el número de serie "sn". timestamp debe ser tiempo Unix en milisegundos (tolerancia ±10 s frente al servidor).',
  step3Title: '3. Consultar informes de inspección',
  step3Desc: 'Envía el texto cifrado Base64 en {"data": "..."} mediante POST para recibir el arreglo de resultados en orden.',
  paramsTitle: 'Esquema del payload sin cifrar',
  paramColName: 'Campo',
  paramColType: 'Tipo',
  paramColRule: 'Validación',
  paramColDesc: 'Descripción',
  responseTitle: 'Ejemplo de respuesta',
  responseDesc: 'data es un arreglo con la misma longitud y orden que devices; los equipos sin informe devuelven null.',
  pythonTitle: 'Ejemplo completo en Python',
  pythonSubtitle: 'Misma lógica de cifrado que el cliente de escritorio. Instala requests y cryptography, reemplaza IMEI/SN y ejecuta.',
  installCmdLabel: 'Instalar dependencias',
  copyCode: 'Copiar código',
  copied: 'Copiado',
}

const itApi: ApiPageCopy = {
  eyebrow: 'DEVELOPER API',
  title: 'API Report di ispezione',
  subtitle:
    'Endpoint pubblico in sola lettura con lo stesso protocollo di cifratura RSA del client desktop. Supporta ricerche singole e in blocco.',
  tryOnlineBtn: 'Prova ricerca online',
  baseUrlLabel: 'URL base',
  authLabel: 'Autenticazione',
  authValue: 'Senza login · Cifratura RSA PKCS#1 v1.5 + timestamp in millisecondi',
  batchLabel: 'Dimensione blocco',
  batchValue: 'Fino a 200 dispositivi per chiamata; ordine preservato (null se assente)',
  step1Title: '1. Ottieni la chiave pubblica RSA',
  step1Desc: 'Recupera la chiave pubblica PEM a 2048 bit dall’endpoint pubblico. Puoi mantenerla in cache in memoria.',
  step2Title: '2. Prepara e cifra il payload',
  step2Desc:
    'Serializza l’elenco dispositivi e il timestamp in millisecondi in JSON, suddividi i byte UTF-8 in blocchi da 128 byte, cifra ogni blocco con RSA PKCS#1 v1.5, concatena e codifica in Base64.',
  step2Note:
    'Nota: la chiave del campo IMEI è "ime" (non "imei") e il seriale è "sn". timestamp deve essere il tempo Unix in millisecondi (tolleranza ±10 s rispetto al server).',
  step3Title: '3. Richiedi i report di ispezione',
  step3Desc: 'Invia in POST il testo cifrato Base64 dentro {"data": "..."} per ricevere l’elenco ordinato dei report.',
  paramsTitle: 'Schema del payload in chiaro',
  paramColName: 'Campo',
  paramColType: 'Tipo',
  paramColRule: 'Validazione',
  paramColDesc: 'Descrizione',
  responseTitle: 'Esempio di risposta',
  responseDesc: 'data è un array con stessa lunghezza e ordine di devices; i dispositivi non trovati restituiscono null.',
  pythonTitle: 'Esempio completo in Python',
  pythonSubtitle: 'Identico all’implementazione del client desktop. Installa requests e cryptography, inserisci IMEI/SN ed esegui.',
  installCmdLabel: 'Installa dipendenze',
  copyCode: 'Copia codice',
  copied: 'Copiato',
}

export const reportPageCopy: Record<Locale, ReportPageCopy> = {
  en: enReport,
  'zh-CN': zhCnReport,
  'zh-TW': zhTwReport,
  ja: jaReport,
  fr: frReport,
  es: esReport,
  it: itReport,
}

export const apiPageCopy: Record<Locale, ApiPageCopy> = {
  en: enApi,
  'zh-CN': zhCnApi,
  'zh-TW': zhTwApi,
  ja: jaApi,
  fr: frApi,
  es: esApi,
  it: itApi,
}
