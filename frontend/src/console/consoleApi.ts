/**
 * 内部控制台 API 客户端：
 * - 所有 POST 请求强制拉取 FastAPI RSA 公钥并通过 RSAES-PKCS1-v1_5 分块加密传输（绝无明文 POST）
 * - 使用 ERP 账号换取的内部控制台 JWT 进行认证
 */

import { encryptRsaMessage } from '../utils/rsaEncrypt'

const API_BASE = '/internal-api'
const TOKEN_KEY = 'smart-console-jwt'
const USER_KEY = 'smart-console-user'

let cachedPublicKey: string | null = null

export interface ConsoleUser {
  username: string
  name: string
}

export interface DeviceListItem {
  uuid: string
  imei?: string | null
  imei2?: string | null
  serial_number?: string | null
  marketing_name?: string | null
  product_name?: string | null
  product_type?: string | null
  color?: string | null
  storage_label?: string | null
  sku?: string | null
  battery_capacity?: number | null
  cycle_count?: number | null
  oem_status?: string | null
  mdm_status?: string | null
  icloud_status?: string | null
  latest_grade?: string | null
  latest_inspection_status?: string | null
  latest_inspected_at?: string | null
  latest_inspection_uuid?: string | null
  inspections_count: number
  attachments_count: number
  erp_sync_status?: string | null
  erp_synced_at?: string | null
  erp_last_error?: string | null
  first_seen_at: string
  last_seen_at: string
  created_at: string
}

export interface TimelineEvent {
  moment: string
  kind: 'snapshot' | 'inspection' | 'attachment' | 'component'
  part: string
  uuid: string
  details: Record<string, unknown>
}

export interface DeviceAttachment {
  uuid: string
  device_id: string
  inspection_id?: string | null
  source: string
  imei?: string | null
  serial_number?: string | null
  category: string
  filename: string
  content_type: string
  size_bytes: number
  sha256: string
  bucket: string
  object_key: string
  metadata: Record<string, unknown>
  captured_at: string
  created_at: string
  download_url?: string
}

export interface InspectionDetail {
  uuid: string
  device_id: string
  source: string
  grade?: string | null
  status: string
  remark?: string | null
  counts: Record<string, number>
  defect_ids: number[]
  report_id?: string | null
  completed_at: string
  report: Record<string, unknown>
  snapshot_status: string
  items_status: string
  items: Array<{
    item_type: string
    item_key: string
    sequence: number
    title?: string | null
    status: string
    inspected?: boolean | null
    remark?: string | null
    defect_ids: number[]
    details: Record<string, unknown>
  }>
  erp_sync?: {
    status: string
    retry_count: number
    http_status?: number | null
    synced_at?: string | null
    last_error?: string | null
  } | null
}

export interface ErpSyncItem {
  inspection_id: string
  device_id: string
  imei?: string | null
  serial_number?: string | null
  marketing_name?: string | null
  grade?: string | null
  status: string
  retry_count: number
  http_status?: number | null
  last_error?: string | null
  next_retry_at?: string | null
  synced_at?: string | null
  created_at: string
}

export interface ErpSyncOverview {
  summary: Array<{ status: string; count: number; oldest?: string | null }>
  items: ErpSyncItem[]
}

export interface RequestLogItem {
  id: number
  method: string
  path: string
  query_string?: string | null
  source?: string | null
  status_code: number
  duration_ms: number
  request_bytes: number
  client_ip?: string | null
  imei?: string | null
  error_code?: string | null
  created_at: string
}

export class ConsoleApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function getStoredUser(): ConsoleUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as ConsoleUser) : null
  } catch {
    return null
  }
}

export function saveConsoleSession(token: string, user: ConsoleUser): void {
  try {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {
    // ignore storage errors
  }
}

export function clearConsoleSession(): void {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  } catch {
    // ignore
  }
}

async function getBackendRsaPublicKey(forceRefresh = false): Promise<string> {
  if (cachedPublicKey && !forceRefresh) return cachedPublicKey
  const resp = await fetch(`${API_BASE}/utils/rsa/public`, { cache: 'no-store' })
  if (!resp.ok) {
    throw new ConsoleApiError(resp.status, '获取后端 RSA 公钥失败')
  }
  const json = await resp.json()
  const pem = json?.data?.rsa_public
  if (!pem || typeof pem !== 'string') {
    throw new ConsoleApiError(500, '后端未返回有效的 RSA 公钥')
  }
  cachedPublicKey = pem
  return pem
}

async function parseErrorMessage(resp: Response): Promise<string> {
  try {
    const body = await resp.json()
    return body?.detail || body?.message || body?.error || `请求失败 (HTTP ${resp.status})`
  } catch {
    return `请求失败 (HTTP ${resp.status})`
  }
}

async function authFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken()
  const headers = new Headers(init.headers)
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  const resp = await fetch(`${API_BASE}${path}`, { ...init, headers })
  if (resp.status === 401) {
    clearConsoleSession()
    throw new ConsoleApiError(401, '登录已过期，请重新登录')
  }
  if (!resp.ok) {
    throw new ConsoleApiError(resp.status, await parseErrorMessage(resp))
  }
  if (resp.status === 204) return undefined as T
  return (await resp.json()) as T
}

async function encryptedPost<T>(
  path: string,
  payload: Record<string, unknown>,
  withAuth = true
): Promise<T> {
  const pem = await getBackendRsaPublicKey()
  const plain = JSON.stringify({ ...payload, timestamp: Date.now() })
  const ciphertext = encryptRsaMessage(pem, plain)
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (withAuth) {
    const token = getStoredToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  let resp = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ data: ciphertext }),
  })

  // 若服务端重启更换了临时 RSA 密钥，自动刷新一次公钥重发
  if (resp.status === 400) {
    const cloned = await resp.clone().json().catch(() => null)
    if (cloned?.error === 'encryption_required') {
      const freshPem = await getBackendRsaPublicKey(true)
      const freshCipher = encryptRsaMessage(freshPem, JSON.stringify({ ...payload, timestamp: Date.now() }))
      resp = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ data: freshCipher }),
      })
    }
  }

  if (resp.status === 401 && withAuth) {
    clearConsoleSession()
    throw new ConsoleApiError(401, '登录已过期，请重新登录')
  }
  if (!resp.ok) {
    throw new ConsoleApiError(resp.status, await parseErrorMessage(resp))
  }
  return (await resp.json()) as T
}

export async function loginWithErp(username: string, password: string): Promise<{
  access_token: string
  user: ConsoleUser
}> {
  const res = await encryptedPost<{ access_token: string; user: ConsoleUser }>(
    '/auth/login',
    { username: username.trim(), password },
    false
  )
  saveConsoleSession(res.access_token, res.user)
  return res
}

export function fetchMe(): Promise<ConsoleUser> {
  return authFetch<ConsoleUser>('/auth/me')
}

export function listDevices(params: {
  q?: string
  grade?: string
  erp_status?: string
  cursor?: string | null
  limit?: number
}): Promise<{ items: DeviceListItem[]; next_cursor: string | null }> {
  const sp = new URLSearchParams()
  if (params.q) sp.set('q', params.q)
  if (params.grade) sp.set('grade', params.grade)
  if (params.erp_status) sp.set('erp_status', params.erp_status)
  if (params.cursor) sp.set('cursor', params.cursor)
  sp.set('limit', String(params.limit || 30))
  return authFetch(`/devices?${sp.toString()}`)
}

export function getDeviceProfile(uuid: string): Promise<DeviceListItem> {
  return authFetch(`/devices/${uuid}`)
}

export function getDeviceTimeline(
  uuid: string,
  cursor?: string | null,
  limit = 50
): Promise<{ items: TimelineEvent[]; next_cursor: string | null }> {
  const sp = new URLSearchParams({ limit: String(limit) })
  if (cursor) sp.set('cursor', cursor)
  return authFetch(`/devices/${uuid}/timeline?${sp.toString()}`)
}

export function getDeviceInspections(
  uuid: string,
  limit = 30
): Promise<{ items: Array<{ uuid: string; completed_at: string; grade?: string | null; status: string; counts: Record<string, number> }>; next_cursor: string | null }> {
  return authFetch(`/devices/${uuid}/inspections?limit=${limit}`)
}

export function getDeviceAttachments(
  uuid: string,
  limit = 50
): Promise<{ items: DeviceAttachment[]; next_cursor: string | null }> {
  return authFetch(`/devices/${uuid}/attachments?limit=${limit}&include_url=true`)
}

export function getInspectionDetail(uuid: string): Promise<InspectionDetail> {
  return authFetch(`/inspections/${uuid}`)
}

export async function downloadInspectionJson(uuid: string, imei?: string | null): Promise<void> {
  const token = getStoredToken()
  const resp = await fetch(`${API_BASE}/inspections/${uuid}/download`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (resp.status === 401) {
    clearConsoleSession()
    throw new ConsoleApiError(401, '登录已过期，请重新登录')
  }
  if (!resp.ok) {
    throw new ConsoleApiError(resp.status, await parseErrorMessage(resp))
  }
  const blob = await resp.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `inspection-report-${imei || uuid.slice(0, 8)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function listErpSync(status = 'all', limit = 50): Promise<ErpSyncOverview> {
  const sp = new URLSearchParams({ status, limit: String(limit) })
  return authFetch(`/operations/erp-sync?${sp.toString()}`)
}

export function retryErpSync(inspectionUuid: string): Promise<{ inspection_id: string; status: string; requeued: boolean }> {
  return encryptedPost(`/operations/erp-sync/${inspectionUuid}/retry`, {})
}

export function listRequestLogs(params: {
  status_code?: string
  method?: string
  path?: string
  imei?: string
  cursor?: string | null
  limit?: number
}): Promise<{ items: RequestLogItem[]; next_cursor: string | null }> {
  const sp = new URLSearchParams({ limit: String(params.limit || 50) })
  if (params.status_code) sp.set('status_code', params.status_code)
  if (params.method) sp.set('method', params.method)
  if (params.path) sp.set('path', params.path)
  if (params.imei) sp.set('imei', params.imei)
  if (params.cursor) sp.set('cursor', params.cursor)
  return authFetch(`/operations/request-logs?${sp.toString()}`)
}
