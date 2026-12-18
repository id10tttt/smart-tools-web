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

function readEmbeddedExtension<T>(report: InspectionReport, key: 'OEM' | 'MDM' | 'iCloud'): T | null {
  const content = asRecord(report.content)
  if (!content) return null
  const context = asRecord(content.ActivationReportContext)
  const extensions = asRecord(context?.extensions)
  const candidate = extensions?.[key] ?? context?.[key] ?? content[key]
  const record = asRecord(candidate)
  return record && Object.keys(record).length > 0 ? (record as T) : null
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
  const rawParts = Array.isArray(rawOem?.Parts) ? rawOem.Parts : []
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
