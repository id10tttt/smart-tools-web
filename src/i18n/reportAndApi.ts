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
  submitBtn: 'Query Report',
  submittingBtn: 'Querying…',
  clearBtn: 'Clear',
  securityHint:
    'Both IMEI and serial number are required to prevent enumeration. Payloads are encrypted with the ERP RSA public key.',
  iosOnlyHint:
    'Only inspection reports completed and submitted from the iOS app (Giggle Check) can be queried.',
  apiCta: 'Integrating in code? View API & Python example',
  notFoundTitle: 'No inspection report found',
  notFoundBody:
    'Verify that the IMEI and serial number match, and confirm the report has been uploaded from Giggle Check.',
  errorTitle: 'Query failed',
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
  title: 'Inspection Report Query API',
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

export const reportPageCopy: Record<Locale, ReportPageCopy> = {
  en: enReport,
  'zh-CN': zhCnReport,
  'zh-TW': zhTwReport,
  ja: enReport,
  fr: enReport,
  es: enReport,
  it: enReport,
}

export const apiPageCopy: Record<Locale, ApiPageCopy> = {
  en: enApi,
  'zh-CN': zhCnApi,
  'zh-TW': zhTwApi,
  ja: enApi,
  fr: enApi,
  es: enApi,
  it: enApi,
}
