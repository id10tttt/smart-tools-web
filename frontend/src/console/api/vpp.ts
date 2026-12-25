import { authFetch, encryptedPost } from './client'

export interface VppLocationInfo {
  apple_uid: string | null
  service_id: string
  service_name: string
  organization_name: string | null
  token_expires_at: string | null
  client_registered: boolean
  webhook_url: string | null
  subscribed_notifications: string[]
  last_sync_at: string | null
  last_error: string | null
}

export interface VppLocationOverview {
  vpp_enabled: boolean
  configured_webhook_url: string | null
  license_expire_days: number
  location: VppLocationInfo | null
  task_counts: Record<string, number>
}

export interface VppAppItem {
  id: number
  name: string
  active: boolean
  adam_id: string
  pricing_param: string
  bundle_id: string | null
  device_assignable: boolean
  revocable: boolean
  available_count: number
  assigned_count: number
  package_mode: 'manifest' | 'direct' | 'none'
  package_url: string | null
  package_version: string | null
  package_sha256: string | null
  last_sync_at: string | null
}

export interface VppTaskItem {
  task_id: string
  request_key: string
  app_id: number
  serial_number: string
  imei: string | null
  station_id: string | null
  operation: 'assign' | 'revoke'
  status:
    | 'queued'
    | 'submitted'
    | 'verifying'
    | 'ready'
    | 'installed'
    | 'install_failed'
    | 'revoked'
    | 'failed'
  apple_event_id: string | null
  attempts: number
  error_code: string | null
  error_message: string | null
  package: {
    manifest_url: string | null
    version: string | null
    url: string | null
    sha256: string | null
    bundle_id: string | null
  }
  installed_version: string | null
  install_error: string | null
  installed_at: string | null
  completed_at: string | null
  created_at: string | null
  updated_at: string | null
}

export interface VppLicenseItem {
  id: number
  app_id: number
  serial_number: string
  imei: string | null
  state: 'assigned' | 'revoked' | 'unknown'
  verified_at: string | null
  expires_at: string | null
  last_event_id: string | null
  last_task_id: number | null
  updated_at: string | null
}

export interface VppSyncResult {
  apple_uid: string
  service_id: string
  organization_name: string
  token_expires_at: string
  webhook_url: string | null
  subscribed_notifications: string[]
  assets_total: number
  created: number
  updated: number
}

export interface PagedResponse<T> {
  total: number
  page: number
  limit: number
  items: T[]
}

export function getVppLocationOverview(): Promise<VppLocationOverview> {
  return authFetch<VppLocationOverview>('/vpp/admin/location')
}

export function syncVppLocation(adoptExistingService = false): Promise<VppSyncResult> {
  return encryptedPost<VppSyncResult>('/vpp/admin/sync', {
    adopt_existing_service: adoptExistingService,
  })
}

export function listVppAdminApps(): Promise<{ items: VppAppItem[] }> {
  return authFetch<{ items: VppAppItem[] }>('/vpp/admin/apps')
}

export function updateVppApp(
  appId: number,
  body: {
    name?: string
    active?: boolean
    bundle_id?: string
    package_url?: string
    package_version?: string
    package_sha256?: string
  }
): Promise<VppAppItem> {
  return authFetch<VppAppItem>(`/vpp/admin/apps/${appId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function listVppTasks(params: {
  status?: string
  operation?: string
  serial_number?: string
  page?: number
  limit?: number
}): Promise<PagedResponse<VppTaskItem>> {
  const qs = new URLSearchParams()
  if (params.status) qs.set('status', params.status)
  if (params.operation) qs.set('operation', params.operation)
  if (params.serial_number) qs.set('serial_number', params.serial_number)
  if (params.page) qs.set('page', String(params.page))
  if (params.limit) qs.set('limit', String(params.limit))
  const suffix = qs.toString() ? `?${qs.toString()}` : ''
  return authFetch<PagedResponse<VppTaskItem>>(`/vpp/admin/tasks${suffix}`)
}

export function retryVppTask(taskUuid: string): Promise<VppTaskItem> {
  return encryptedPost<VppTaskItem>(`/vpp/admin/tasks/${taskUuid}/retry`, {})
}

export function createVppAssignTask(body: {
  app_id: number
  serial_number: string
  request_key: string
  station_id?: string
  imei?: string
}): Promise<VppTaskItem> {
  return encryptedPost<VppTaskItem>('/vpp/tasks', body)
}

export function listVppLicenses(params: {
  state?: string
  app_id?: number
  serial_number?: string
  imei?: string
  page?: number
  limit?: number
}): Promise<PagedResponse<VppLicenseItem>> {
  const qs = new URLSearchParams()
  if (params.state) qs.set('state', params.state)
  if (params.app_id !== undefined) qs.set('app_id', String(params.app_id))
  if (params.serial_number) qs.set('serial_number', params.serial_number)
  if (params.imei) qs.set('imei', params.imei)
  if (params.page) qs.set('page', String(params.page))
  if (params.limit) qs.set('limit', String(params.limit))
  const suffix = qs.toString() ? `?${qs.toString()}` : ''
  return authFetch<PagedResponse<VppLicenseItem>>(`/vpp/admin/licenses${suffix}`)
}

export function batchRevokeVppLicenses(
  appId: number,
  serialNumbers: string[]
): Promise<{ count: number; items: VppTaskItem[] }> {
  return encryptedPost<{ count: number; items: VppTaskItem[] }>('/vpp/admin/licenses/revoke', {
    app_id: appId,
    serial_numbers: serialNumbers,
    station_id: 'console-admin',
  })
}
