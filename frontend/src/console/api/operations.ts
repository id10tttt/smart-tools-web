import { authFetch, encryptedPost } from './client'
import type {
  ErpSyncOverview,
  PaginatedResponse,
  RequestLogDetail,
  RequestLogItem,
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
