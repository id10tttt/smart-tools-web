import { API_BASE, authFetch, ConsoleApiError, encryptedPost, parseErrorMessage } from './client'
import { expireConsoleSession, getStoredToken } from './session'
import type {
  DeviceAttachment,
  DeviceDailyStats,
  DeviceInspectionSummary,
  DeviceListItem,
  ErpTraceSyncStatus,
  InspectionDetail,
  PaginatedResponse,
  SnapshotDetail,
  TimelineEvent,
} from './types'

export function listDevices(params: {
  q?: string
  grade?: string
  erp_status?: string
  has_report?: boolean
  cursor?: string | null
  limit?: number
  page?: number
}): Promise<PaginatedResponse<DeviceListItem>> {
  const sp = new URLSearchParams()
  if (params.q) sp.set('q', params.q)
  if (params.grade) sp.set('grade', params.grade)
  if (params.erp_status) sp.set('erp_status', params.erp_status)
  if (params.has_report !== undefined) sp.set('has_report', String(params.has_report))
  if (params.cursor) sp.set('cursor', params.cursor)
  sp.set('limit', String(params.limit || 80))
  sp.set('page', String(params.page || 1))
  return authFetch(`/devices?${sp.toString()}`)
}

export function getDeviceStats(): Promise<DeviceDailyStats> {
  return authFetch('/devices/stats')
}

export function getDeviceProfile(uuid: string): Promise<DeviceListItem> {
  return authFetch(`/devices/${uuid}`)
}

export function getDeviceTimeline(
  uuid: string,
  cursor?: string | null,
  limit = 80,
  page = 1
): Promise<{ items: TimelineEvent[]; next_cursor: string | null }> {
  const sp = new URLSearchParams({ limit: String(limit), page: String(page) })
  if (cursor) sp.set('cursor', cursor)
  return authFetch(`/devices/${uuid}/timeline?${sp.toString()}`)
}

export function getDeviceInspections(
  uuid: string,
  limit = 80,
  page = 1
): Promise<{ items: DeviceInspectionSummary[]; next_cursor: string | null }> {
  return authFetch(`/devices/${uuid}/inspections?limit=${limit}&page=${page}`)
}

export function getDeviceAttachments(
  uuid: string,
  limit = 80,
  page = 1
): Promise<{ items: DeviceAttachment[]; next_cursor: string | null }> {
  return authFetch(`/devices/${uuid}/attachments?limit=${limit}&page=${page}&include_url=true`)
}

export function getInspectionDetail(uuid: string): Promise<InspectionDetail> {
  return authFetch(`/inspections/${uuid}`)
}

export function getSnapshotDetail(uuid: string): Promise<SnapshotDetail> {
  return authFetch(`/device-snapshots/${uuid}`)
}

export function getErpTraceSyncStatus(): Promise<ErpTraceSyncStatus> {
  return authFetch('/devices/erp-trace-sync/status')
}

export function toggleErpTraceSync(enabled: boolean): Promise<ErpTraceSyncStatus> {
  return authFetch('/devices/erp-trace-sync/toggle', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled }),
  })
}

export function triggerErpTraceSync(): Promise<ErpTraceSyncStatus & { ok: boolean; queued: boolean }> {
  return encryptedPost('/devices/erp-trace-sync/trigger', {})
}

export async function downloadInspectionJson(
  uuid: string,
  imei?: string | null
): Promise<void> {
  const token = getStoredToken()
  const resp = await fetch(`${API_BASE}/inspections/${uuid}/download`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (resp.status === 401) {
    expireConsoleSession()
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
