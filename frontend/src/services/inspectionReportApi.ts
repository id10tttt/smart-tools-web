import { encryptRsaMessage } from '../utils/rsaEncrypt'

export const IMEI_REGEX = /^[0-9]{15}$/
export const SERIAL_REGEX = /^[A-Za-z0-9]{8,20}$/

export interface InspectionReportItem {
  title: string
  status: string
  details: string[]
}

export interface OemPart {
  Name?: string
  CurrentSerial?: string | null
  FactorySerial?: string | null
  Status?: string
  Reason?: string | null
  RepairNotice?: boolean
  Unsealed?: boolean
}

export interface OemCheck {
  Status?: string
  Parts?: OemPart[]
  RepairReport?: Record<string, unknown>
  Syslog?: {
    FactoryData?: Record<string, string[]>
    RepairNotices?: string[]
  }
}

export interface MdmCheck {
  Status?: string
  StatusText?: string
  Supervision?: string
  SupervisionText?: string
  Chaperoned?: boolean | null
  IsSupervised?: boolean | null
  IsMDMUnremovable?: boolean | null
  HasMDMProfile?: boolean | null
  States?: Record<string, string | null>
}

export interface IcloudCheck {
  Status?: string
  StatusText?: string
  IsAssociated?: boolean | null
  State?: string | null
}

export interface InspectionReport {
  grade: string
  remark: string
  completed_at: string
  items: InspectionReportItem[]
  report_json: Record<string, unknown>
  content: Record<string, unknown>
  oem?: OemCheck | null
  mdm?: MdmCheck | null
  icloud?: IcloudCheck | null
}

interface ApiEnvelope<T> {
  code?: number
  message?: string
  data?: T
}

const API_BASE = (import.meta.env.VITE_OMS_API_BASE || '').replace(/\/$/, '')
let cachedPublicKey: string | null = null

export async function fetchRsaPublicKey(forceRefresh = false): Promise<string> {
  if (cachedPublicKey && !forceRefresh) {
    return cachedPublicKey
  }
  const res = await fetch(`${API_BASE}/api/v1/utils/rsa/public`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
  }
  const json = (await res.json()) as ApiEnvelope<{ rsa_public?: string }>
  const pem = json?.data?.rsa_public
  if (json?.code !== 200 || typeof pem !== 'string' || !pem.includes('PUBLIC KEY')) {
    throw new Error(json?.message || 'RSA_PUBLIC_KEY_UNAVAILABLE')
  }
  cachedPublicKey = pem
  return pem
}

export async function queryInspectionReport(
  imei: string,
  serial: string
): Promise<InspectionReport | null> {
  const cleanImei = imei.trim()
  const cleanSerial = serial.trim().toUpperCase()

  if (!IMEI_REGEX.test(cleanImei)) {
    throw new Error('INVALID_IMEI')
  }
  if (!SERIAL_REGEX.test(cleanSerial)) {
    throw new Error('INVALID_SERIAL')
  }

  const publicKey = await fetchRsaPublicKey()
  const payload = JSON.stringify({
    devices: [{ ime: cleanImei, sn: cleanSerial }],
    timestamp: Date.now(),
  })
  const ciphertext = encryptRsaMessage(publicKey, payload)

  const res = await fetch(`${API_BASE}/api/v1/giggle/check/report/query`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ data: ciphertext }),
  })

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
  }

  const json = (await res.json()) as ApiEnvelope<Array<InspectionReport | null>>
  if (json?.code !== 200) {
    throw new Error(json?.message || 'QUERY_FAILED')
  }
  if (!Array.isArray(json.data) || json.data.length === 0) {
    return null
  }
  return json.data[0] ?? null
}
