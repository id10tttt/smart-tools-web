import { DEVICE_MAPPINGS } from '../data/deviceMappings'
import type { ReportPageCopy } from '../i18n/reportAndApi'
import { translateColorName } from '../i18n/reportTranslator'
import type { Locale } from '../i18n/types'
import type {
  IcloudCheck,
  InspectionReport,
  MdmCheck,
  OemCheck,
  OemPart,
} from '../services/inspectionReportApi'

export type SecurityLevel = 'ok' | 'warning' | 'danger'

export interface NormalizedIcloud {
  level: SecurityLevel
  code: 'ok' | 'not_associated' | 'associated'
  isDefault: boolean
  isAssociated: boolean | null
  raw: IcloudCheck | null
}

export interface NormalizedMdm {
  level: SecurityLevel
  code: 'ok' | 'not_found' | 'detected' | 'incomplete' | 'failed'
  isDefault: boolean
  supervised: boolean | null
  hasProfile: boolean | null
  isUnremovable: boolean | null
  raw: MdmCheck | null
}

export interface NormalizedOem {
  level: SecurityLevel
  code: 'ok' | 'match' | 'mismatch' | 'abnormal' | 'repaired' | 'warning'
  isDefault: boolean
  parts: OemPart[]
  issueCount: number
  raw: OemCheck | null
}

export interface NormalizedSecurityChecks {
  icloud: NormalizedIcloud
  mdm: NormalizedMdm
  oem: NormalizedOem
}

export interface DeviceBasicField {
  key: string
  label: string
  value: string
  mono?: boolean
}

export interface DeviceBasicInfo {
  headline: string
  marketingName: string | null
  productType: string | null
  storageText: string | null
  colorText: string | null
  completedAtText: string
  fields: DeviceBasicField[]
}

const SKU_MAP = new Map(DEVICE_MAPPINGS.map((d) => [d.deviceSku.toLowerCase(), d]))

const OEM_PART_PRIORITY: Record<string, number> = {
  Abnormal: 0,
  Mismatch: 1,
  Repaired: 2,
  Warning: 3,
  Unknown: 4,
  Match: 5,
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

function formatStorage(raw: unknown): string {
  const num = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw) : NaN
  if (!Number.isFinite(num) || num <= 0) return ''
  // Apple reports TotalDiskCapacity in decimal bytes (e.g. 128000000000 -> 128 GB)
  const gb = Math.round(num / 1_000_000_000)
  if (gb >= 1000 && gb % 1000 === 0) return `${gb / 1000} TB`
  if (gb >= 1024 && gb % 1024 === 0) return `${gb / 1024} TB`
  return gb > 0 ? `${gb} GB` : ''
}

export function formatLocalizedDateTime(raw: string | undefined, locale: Locale): string {
  if (!raw) return ''
  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return raw
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(parsed)
  } catch {
    return raw
  }
}

function extractRegulatoryModel(
  report: InspectionReport,
  content: Record<string, unknown>
): string {
  const reportJson = asRecord(report.report_json)
  const sources = [
    content,
    asRecord(content.DeviceReadSnapshot),
    asRecord(content.DeviceSnapshot),
    asRecord(content.device_info),
    asRecord(reportJson?.device),
    asRecord(reportJson?.device_info),
    reportJson,
  ]
  for (const source of sources) {
    if (!source) continue
    const candidate =
      asString(source.RegulatoryModelNumber) ||
      asString(source.regulatory_model_number) ||
      asString(source.regulatoryModelNumber) ||
      asString(source.regulatory_model)
    if (candidate) return candidate.toUpperCase()
  }
  return ''
}

export function extractDeviceBasicInfo(
  imei: string,
  sn: string,
  report: InspectionReport,
  copy: ReportPageCopy,
  locale: Locale
): DeviceBasicInfo {
  const content = asRecord(report.content) || {}
  const productType = asString(content.ProductType)
  const mapping = productType ? SKU_MAP.get(productType.toLowerCase()) : undefined
  const marketingName = mapping?.marketingName || null
  const fallbackModel =
    productType || asString(content.DeviceName) || asString(content.ModelNumber)

  let modelNumber = asString(content.ModelNumber)
  let regionInfo = asString(content.RegionInfo)
  if (!regionInfo && modelNumber) {
    const combinedMatch = modelNumber.match(/^([A-Z0-9]{5})([A-Z]{1,2}\/[A-Z])$/i)
    if (combinedMatch) {
      modelNumber = combinedMatch[1].toUpperCase()
      regionInfo = combinedMatch[2].toUpperCase()
    }
  }
  const regulatoryModel = extractRegulatoryModel(report, content)
  const storageText = formatStorage(content.TotalDiskCapacity) || null

  const enclosureColor = asString(content.DeviceEnclosureColor)
  const deviceColor = asString(content.DeviceColor)
  let rawColorName = ''
  if (mapping && (enclosureColor || deviceColor)) {
    const colorEntry =
      mapping.colorMaps.find((c) => c.colorCode === enclosureColor) ||
      mapping.colorMaps.find((c) => c.colorCode === deviceColor)
    if (colorEntry) rawColorName = colorEntry.color
  }
  const colorText = rawColorName ? translateColorName(rawColorName, locale) : null

  const battery =
    typeof content.BatteryCapacity === 'number' && Number.isFinite(content.BatteryCapacity)
      ? `${content.BatteryCapacity}%`
      : ''
  const cycles =
    typeof content.CycleCount === 'number' && Number.isFinite(content.CycleCount)
      ? String(content.CycleCount)
      : ''
  const iosVersion =
    asString(content.HumanReadableProductVersionString) || asString(content.ProductVersion)

  const completedAtText = formatLocalizedDateTime(report.completed_at, locale)

  const fields: DeviceBasicField[] = []
  const displayModel = marketingName
    ? productType && marketingName !== productType
      ? `${marketingName} (${productType})`
      : marketingName
    : fallbackModel
  if (displayModel) {
    fields.push({ key: 'model', label: copy.deviceFields.model, value: displayModel })
  }
  if (modelNumber) {
    fields.push({
      key: 'modelNumber',
      label: copy.deviceFields.modelNumber,
      value: modelNumber,
      mono: true,
    })
  }
  if (regionInfo) {
    fields.push({
      key: 'region',
      label: copy.deviceFields.region,
      value: regionInfo,
      mono: true,
    })
  }
  if (regulatoryModel || modelNumber || productType) {
    fields.push({
      key: 'regulatoryModel',
      label: copy.deviceFields.regulatoryModel,
      value: regulatoryModel || '—',
      mono: true,
    })
  }
  if (storageText) {
    fields.push({ key: 'storage', label: copy.deviceFields.storage, value: storageText })
  }
  if (colorText) {
    fields.push({ key: 'color', label: copy.deviceFields.color, value: colorText })
  }
  if (battery) {
    fields.push({ key: 'battery', label: copy.deviceFields.battery, value: battery, mono: true })
  }
  if (cycles) {
    fields.push({ key: 'cycles', label: copy.deviceFields.cycles, value: cycles, mono: true })
  }
  if (iosVersion) {
    fields.push({
      key: 'iosVersion',
      label: copy.deviceFields.iosVersion,
      value: iosVersion,
      mono: true,
    })
  }

  const headlineParts = [marketingName || fallbackModel || `IMEI ${imei}`, storageText, colorText].filter(
    Boolean
  )
  return {
    headline: headlineParts.join(' · ') || `SN ${sn}`,
    marketingName,
    productType: productType || null,
    storageText,
    colorText,
    completedAtText,
    fields,
  }
}

function pickExtensionFromContainer(
  container: Record<string, unknown> | null,
  key: 'OEM' | 'MDM' | 'iCloud'
): Record<string, unknown> | null {
  if (!container) return null
  const lower = key.toLowerCase()
  const candidate = container[key] ?? container[lower]
  const record = asRecord(candidate)
  return record && Object.keys(record).length > 0 ? record : null
}

function readEmbeddedExtension<T>(
  report: InspectionReport,
  key: 'OEM' | 'MDM' | 'iCloud',
  extraSources: Array<Record<string, unknown> | null> = []
): T | null {
  const content = asRecord(report.content)
  const reportJson = asRecord(report.report_json)
  const context = asRecord(content?.ActivationReportContext)
  const containers: Array<Record<string, unknown> | null> = [
    asRecord(context?.extensions),
    context,
    asRecord(content?.extensions),
    content,
    asRecord(content?.DeviceReadSnapshot),
    asRecord(content?.DeviceSnapshot),
    asRecord(reportJson?.extensions),
    reportJson,
    ...extraSources,
  ]
  for (const container of containers) {
    const found = pickExtensionFromContainer(container, key)
    if (found) return found as T
  }
  return null
}

function normalizeOemPart(raw: unknown): OemPart | null {
  const rec = asRecord(raw)
  if (!rec) return null
  const name = asString(rec.Name ?? rec.name)
  const status = asString(rec.Status ?? rec.status)
  const currentSerial = asString(rec.CurrentSerial ?? rec.current_serial ?? rec.currentSerial) || null
  const factorySerial = asString(rec.FactorySerial ?? rec.factory_serial ?? rec.factorySerial) || null
  const reason = asString(rec.Reason ?? rec.reason) || null
  return {
    Name: name || undefined,
    Status: status || undefined,
    CurrentSerial: currentSerial,
    FactorySerial: factorySerial,
    Reason: reason,
    RepairNotice: typeof rec.RepairNotice === 'boolean' ? rec.RepairNotice : undefined,
    Unsealed: typeof rec.Unsealed === 'boolean' ? rec.Unsealed : undefined,
  }
}

export function normalizeSecurityChecks(report: InspectionReport): NormalizedSecurityChecks {
  const rawIcloud = report.icloud || readEmbeddedExtension<IcloudCheck>(report, 'iCloud')
  const rawMdm = report.mdm || readEmbeddedExtension<MdmCheck>(report, 'MDM')
  const rawOem = report.oem || readEmbeddedExtension<OemCheck>(report, 'OEM')

  // iCloud / FMI (absent or unknown defaults to OK per product requirement)
  let icloud: NormalizedIcloud = {
    level: 'ok',
    code: 'ok',
    isDefault: true,
    isAssociated: null,
    raw: rawIcloud,
  }
  if (rawIcloud) {
    const status = asString(rawIcloud.Status).toLowerCase()
    const associated = typeof rawIcloud.IsAssociated === 'boolean' ? rawIcloud.IsAssociated : null
    if (status === 'associated' || associated === true) {
      icloud = { level: 'danger', code: 'associated', isDefault: false, isAssociated: true, raw: rawIcloud }
    } else if (status === 'not_associated' || associated === false) {
      icloud = { level: 'ok', code: 'not_associated', isDefault: false, isAssociated: false, raw: rawIcloud }
    }
  }

  // MDM (absent, unchecked, or unknown defaults to OK per product requirement)
  const supervised =
    typeof rawMdm?.IsSupervised === 'boolean'
      ? rawMdm.IsSupervised
      : typeof rawMdm?.Chaperoned === 'boolean'
        ? rawMdm.Chaperoned
        : null
  const hasProfile = typeof rawMdm?.HasMDMProfile === 'boolean' ? rawMdm.HasMDMProfile : null
  const isUnremovable =
    typeof rawMdm?.IsMDMUnremovable === 'boolean' ? rawMdm.IsMDMUnremovable : null
  let mdm: NormalizedMdm = {
    level: 'ok',
    code: 'ok',
    isDefault: true,
    supervised,
    hasProfile,
    isUnremovable,
    raw: rawMdm,
  }
  if (rawMdm) {
    const status = asString(rawMdm.Status).toLowerCase()
    if (status === 'detected' || hasProfile === true || isUnremovable === true) {
      mdm = { ...mdm, level: 'danger', code: 'detected', isDefault: false }
    } else if (status === 'failed') {
      mdm = { ...mdm, level: 'danger', code: 'failed', isDefault: false }
    } else if (status === 'incomplete') {
      mdm = { ...mdm, level: 'warning', code: 'incomplete', isDefault: false }
    } else if (status === 'not_found') {
      mdm = { ...mdm, level: 'ok', code: 'not_found', isDefault: false }
    }
  }

  // OEM (absent or unknown defaults to OK per product requirement)
  const rawPartsSource = Array.isArray(rawOem?.Parts)
    ? rawOem.Parts
    : Array.isArray((rawOem as Record<string, unknown> | null)?.parts)
      ? ((rawOem as Record<string, unknown>).parts as unknown[])
      : []
  const rawParts = rawPartsSource
    .map(normalizeOemPart)
    .filter((p): p is OemPart => p !== null)
  const parts = [...rawParts].sort(
    (a, b) =>
      (OEM_PART_PRIORITY[a.Status || ''] ?? 9) - (OEM_PART_PRIORITY[b.Status || ''] ?? 9)
  )
  const issueCount = parts.filter((p) =>
    ['Abnormal', 'Mismatch', 'Repaired', 'Warning'].includes(p.Status || '')
  ).length
  let oem: NormalizedOem = {
    level: 'ok',
    code: 'ok',
    isDefault: true,
    parts,
    issueCount,
    raw: rawOem,
  }
  if (rawOem) {
    const status = asString(rawOem.Status)
    if (status === 'Abnormal') {
      oem = { ...oem, level: 'danger', code: 'abnormal', isDefault: false }
    } else if (status === 'Mismatch') {
      oem = { ...oem, level: 'danger', code: 'mismatch', isDefault: false }
    } else if (status === 'Repaired') {
      oem = { ...oem, level: 'warning', code: 'repaired', isDefault: false }
    } else if (status === 'Warning') {
      oem = { ...oem, level: 'warning', code: 'warning', isDefault: false }
    } else if (status === 'Match') {
      oem = { ...oem, level: 'ok', code: 'match', isDefault: false }
    }
  }

  return { icloud, mdm, oem }
}

export interface BackendInspectionSource {
  grade?: string | null
  remark?: string | null
  completed_at: string
  report: Record<string, unknown>
}

export interface BackendDeviceFallback {
  imei?: string | null
  serial_number?: string | null
  product_type?: string | null
  model_number?: string | null
  model_number_raw?: string | null
  version?: string | null
  regulatory_model?: string | null
  total_disk_capacity?: number | null
  enclosure_color_code?: string | null
  device_color_code?: string | null
  battery_capacity?: number | null
  cycle_count?: number | null
  product_version?: string | null
  oem_status?: string | null
  mdm_status?: string | null
  icloud_status?: string | null
}

/**
 * 将后台 `/api/v1/inspections/{uuid}` 详情记录转换为与官网 `/report` 完全一致的 `InspectionReport` 结构，
 * 与 ERP `StockLotInspectionReport._build_inspection_report_fields` 保持同一套解析规则，避免维护两套报告数据。
 */
export function buildInspectionReportFromDetail(
  detail: BackendInspectionSource,
  device?: BackendDeviceFallback | null
): InspectionReport {
  const envelope = asRecord(detail.report) || {}
  const rawReport = asRecord(envelope.report) || envelope
  const rawContent = asRecord(envelope.content) || {}
  const content: Record<string, unknown> = { ...rawContent }

  // 仅在原始 content 缺失对应字段时，用设备主档补全基础信息，避免重复展示不同来源数据
  if (device) {
    if (!asString(content.ProductType) && device.product_type) content.ProductType = device.product_type
    if (!asString(content.ModelNumber) && (device.model_number_raw || device.model_number)) {
      content.ModelNumber = device.model_number_raw || device.model_number
    }
    if (!asString(content.RegionInfo) && device.version) content.RegionInfo = device.version
    if (!asString(content.RegulatoryModelNumber) && device.regulatory_model) {
      content.RegulatoryModelNumber = device.regulatory_model
    }
    if (!content.TotalDiskCapacity && device.total_disk_capacity) {
      content.TotalDiskCapacity = device.total_disk_capacity
    }
    if (!asString(content.DeviceEnclosureColor) && device.enclosure_color_code) {
      content.DeviceEnclosureColor = device.enclosure_color_code
    }
    if (!asString(content.DeviceColor) && device.device_color_code) {
      content.DeviceColor = device.device_color_code
    }
    if (typeof content.BatteryCapacity !== 'number' && typeof device.battery_capacity === 'number') {
      content.BatteryCapacity = device.battery_capacity
    }
    if (typeof content.CycleCount !== 'number' && typeof device.cycle_count === 'number') {
      content.CycleCount = device.cycle_count
    }
    if (!asString(content.ProductVersion) && device.product_version) {
      content.ProductVersion = device.product_version
    }
  }

  const testsObj = asRecord(rawReport.tests)
  const testEntries = testsObj
    ? Object.entries(testsObj)
        .filter(([, item]) => Boolean(asRecord(item)))
        .map(([key, item]) => ({ key, item: item as Record<string, unknown> }))
    : []
  const gradingRaw = Array.isArray(rawReport.grading_items) ? rawReport.grading_items : []
  const gradingEntries = gradingRaw
    .filter((item) => Boolean(asRecord(item)))
    .map((item, idx) => ({ key: String((item as Record<string, unknown>).key || idx), item: item as Record<string, unknown> }))

  const items: InspectionReport['items'] = []
  const itemRemarks: string[] = []

  for (const { key, item } of [...testEntries, ...gradingEntries]) {
    const title = asString(item.title) || asString(item.name) || key
    if (!title) continue

    const remark = asString(item.remark)
    if (remark) itemRemarks.push(remark)

    const detailsSet = new Set<string>()
    const notes = asString(item.notes)
    if (notes) detailsSet.add(notes)
    if (remark) detailsSet.add(remark)
    if (Array.isArray(item.defect_ids)) {
      for (const defect of item.defect_ids) {
        const rec = asRecord(defect)
        const name = rec ? asString(rec.name) : ''
        if (name) detailsSet.add(name)
      }
    }

    let status = asString(item.status)
    if (status === 'skipped') status = 'skip'
    if (status === 'inspected') status = 'pass'
    if (!status && typeof item.inspected === 'boolean') {
      const hasDefects = Array.isArray(item.defect_ids) && item.defect_ids.length > 0
      status = hasDefects ? 'fail' : item.inspected ? 'pass' : 'pending'
    }

    items.push({
      title,
      status,
      details: Array.from(detailsSet),
    })
  }

  const topRemark = asString(rawReport.remark) || asString(envelope.remark) || asString(detail.remark)
  const finalRemark = topRemark || Array.from(new Set(itemRemarks)).join('；')
  const grade = asString(rawReport.grade) || asString(detail.grade)
  const completedAt = asString(rawReport.completed_at) || detail.completed_at

  const draft: InspectionReport = {
    grade,
    remark: finalRemark,
    completed_at: completedAt,
    items,
    report_json: rawReport,
    content,
  }

  const extraSources = [asRecord(envelope.extensions), envelope]
  const embeddedOem = readEmbeddedExtension<OemCheck>(draft, 'OEM', extraSources)
  const embeddedMdm = readEmbeddedExtension<MdmCheck>(draft, 'MDM', extraSources)
  const embeddedIcloud = readEmbeddedExtension<IcloudCheck>(draft, 'iCloud', extraSources)

  draft.oem = embeddedOem || (device?.oem_status ? { Status: device.oem_status } : null)
  draft.mdm = embeddedMdm || (device?.mdm_status ? { Status: device.mdm_status } : null)
  draft.icloud = embeddedIcloud || (device?.icloud_status ? { Status: device.icloud_status } : null)

  return draft
}
