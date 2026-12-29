import { authFetch, encryptedPost } from './client'
import type {
  CatalogListResponse,
  CatalogSyncResult,
  ErpSyncOverview,
  PaginatedResponse,
  RequestLogDetail,
  RequestLogItem,
  WorkerLogsResponse,
} from './types'

export function listErpSync(status = 'all', limit = 80, page = 1): Promise<ErpSyncOverview> {
  const sp = new URLSearchParams({ status, limit: String(limit), page: String(page) })
  return authFetch(`/operations/erp-sync?${sp.toString()}`)
}

export function retryErpSync(
  inspectionUuid: string
): Promise<{ inspection_id: string; status: string; requeued: boolean }> {
  return encryptedPost(`/operations/erp-sync/${inspectionUuid}/retry`, {})
}

export function listRequestLogs(params: {
  status_code?: string
  method?: string
  path?: string
  imei?: string
  cursor?: string | null
  limit?: number
  page?: number
}): Promise<PaginatedResponse<RequestLogItem>> {
  const sp = new URLSearchParams({
    limit: String(params.limit || 80),
    page: String(params.page || 1),
  })
  if (params.status_code) sp.set('status_code', params.status_code)
  if (params.method) sp.set('method', params.method)
  if (params.path) sp.set('path', params.path)
  if (params.imei) sp.set('imei', params.imei)
  if (params.cursor) sp.set('cursor', params.cursor)
  return authFetch(`/operations/request-logs?${sp.toString()}`)
}

export function getRequestLogDetail(logId: number): Promise<RequestLogDetail> {
  return authFetch(`/operations/request-logs/${logId}`)
}

export function listWorkerLogs(params: {
  level?: string
  source?: string
  q?: string
  limit?: number
}): Promise<WorkerLogsResponse> {
  const sp = new URLSearchParams()
  if (params.level) sp.set('level', params.level)
  if (params.source) sp.set('source', params.source)
  if (params.q) sp.set('q', params.q)
  if (params.limit) sp.set('limit', String(params.limit))
  const suffix = sp.toString() ? `?${sp.toString()}` : ''
  return authFetch<WorkerLogsResponse>(`/operations/worker-logs${suffix}`)
}

export function listCatalogItems(params: {
  q?: string
  device_type?: string
  missing?: string
  limit?: number
  page?: number
}): Promise<CatalogListResponse> {
  const sp = new URLSearchParams({
    limit: String(params.limit || 80),
    page: String(params.page || 1),
  })
  if (params.q?.trim()) sp.set('q', params.q.trim())
  if (params.device_type?.trim()) sp.set('device_type', params.device_type.trim())
  if (params.missing && params.missing !== 'all') sp.set('missing', params.missing)
  return authFetch<CatalogListResponse>(`/operations/catalog/items?${sp.toString()}`)
}

export function syncErpCatalog(): Promise<CatalogSyncResult> {
  return encryptedPost<CatalogSyncResult>('/operations/catalog/sync', {})
}
