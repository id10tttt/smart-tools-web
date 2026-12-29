export interface ConsoleUser {
  username: string
  name: string
}

export interface DailyTrendPoint {
  date: string
  activations: number
  inspections: number
}

export interface DailySpecStat {
  marketing_name?: string | null
  product_type?: string | null
  product_name?: string | null
  storage_label?: string | null
  color?: string | null
  enclosure_color_code?: string | null
  device_color_code?: string | null
  sku?: string | null
  activations: number
  inspections: number
}

export type TodaySkuStat = DailySpecStat

export interface DeviceDailyStats {
  date?: string
  timezone?: string
  today_activations: number
  today_inspections: number
  yesterday_activations: number
  yesterday_inspections: number
  daily_trend?: DailyTrendPoint[]
  daily_breakdown?: Record<string, DailySpecStat[]>
  today_by_sku?: TodaySkuStat[]
}

export interface DeviceListItem {
  uuid: string
  imei?: string | null
  imei2?: string | null
  serial_number?: string | null
  udid?: string | null
  manufacturer?: string | null
  device_class?: string | null
  marketing_name?: string | null
  product_name?: string | null
  product_type?: string | null
  hardware_model?: string | null
  regulatory_model?: string | null
  model_number?: string | null
  model_number_raw?: string | null
  version?: string | null
  color?: string | null
  enclosure_color_code?: string | null
  device_color_code?: string | null
  total_disk_capacity?: number | null
  storage_label?: string | null
  sku?: string | null
  product_version?: string | null
  build_version?: string | null
  activation_state?: string | null
  battery_capacity?: number | null
  cycle_count?: number | null
  mlb_serial_number?: string | null
  battery_serial_number?: string | null
  front_camera_serial_number?: string | null
  back_camera_serial_number?: string | null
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
  kind: 'snapshot' | 'inspection' | 'attachment' | 'component' | 'erp_trace'
  part: string
  uuid: string
  details: Record<string, unknown>
}

export interface SnapshotDetail {
  uuid: string
  device_id: string
  source: string
  event_id: string
  event_type: string
  captured_at: string
  received_at?: string | null
  payload: Record<string, unknown>
  mapped_attributes: Record<string, unknown>
  battery_capacity?: number | null
  cycle_count?: number | null
  battery_serial_number?: string | null
  mlb_serial_number?: string | null
  front_camera_serial_number?: string | null
  back_camera_serial_number?: string | null
  product_version?: string | null
  activation_state?: string | null
  oem_status?: string | null
  mdm_status?: string | null
  icloud_status?: string | null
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

export interface DeviceInspectionSummary {
  uuid: string
  completed_at: string
  grade?: string | null
  status: string
  counts: Record<string, number>
}

export interface InspectionItem {
  item_type: string
  item_key: string
  sequence: number
  title?: string | null
  status: string
  inspected?: boolean | null
  remark?: string | null
  defect_ids: number[]
  details: Record<string, unknown>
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
  items: InspectionItem[]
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

export interface ErpTraceSyncStatus {
  configured: boolean
  enabled: boolean
  running: boolean
  cursor?: {
    updated_after?: string | null
    after_id?: number | null
  } | null
  last_run?: {
    pages?: number
    devices_created?: number
    devices_updated?: number
    traces_created?: number
    traces_updated?: number
    error?: string
    finished_at?: string
  } | null
}

export interface PaginatedResponse<T> {
  items: T[]
  next_cursor: string | null
  page: number
  limit: number
  total: number
  total_pages: number
  has_more: boolean
}

export interface ErpSyncOverview {
  summary: Array<{ status: string; count: number; oldest?: string | null }>
  items: ErpSyncItem[]
  page: number
  limit: number
  total: number
  total_pages: number
  has_more: boolean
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
  has_request_body?: boolean
  created_at: string
}

export interface RequestLogDetail extends RequestLogItem {
  request_body?: string | null
}

export interface WorkerLogItem {
  id: string
  ts: string
  level: string
  source: string
  logger: string
  task?: string | null
  pid?: string | null
  message: string
  exc?: string | null
}

export interface WorkerLogsResponse {
  items: WorkerLogItem[]
  total_buffered: number
  redis_available: boolean
}

export interface CatalogProductItem {
  storage: string
  storage_label?: string | null
  sku?: string | null
  default_code?: string | null
  product_name?: string | null
}

export interface CatalogColorItem {
  color_code: string
  color: string
}

export interface CatalogModelItem {
  device_sku: string
  marketing_name?: string | null
  display_name?: string | null
  series?: string | null
  products: CatalogProductItem[]
  colors: CatalogColorItem[]
  updated_at?: string | null
}

export interface CatalogSyncResult {
  synced?: boolean
  changed?: boolean
  skipped?: boolean
  reason?: string
  version?: string | null
  models_count?: number
  products_count?: number
  colors_count?: number
  warnings_count?: number
  synced_at?: string | null
}

export interface CatalogSummary {
  configured: boolean
  version?: string | null
  models_count: number
  products_count: number
  colors_count: number
  missing_colors_count: number
  missing_products_count: number
  updated_at?: string | null
  last_sync?: CatalogSyncResult | null
}

export interface CatalogListResponse {
  summary: CatalogSummary
  items: CatalogModelItem[]
  page: number
  limit: number
  total: number
  total_pages: number
  has_more: boolean
}
