import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Battery,
  CheckCircle2,
  ClipboardList,
  Cpu,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Printer,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Wrench,
  XCircle,
} from 'lucide-react'
import {
  ConsoleApiError,
  downloadInspectionJson,
  getDeviceAttachments,
  getDeviceInspections,
  getDeviceProfile,
  getDeviceTimeline,
  getInspectionDetail,
  retryErpSync,
  type DeviceAttachment,
  type DeviceListItem,
  type InspectionDetail,
  type TimelineEvent,
} from './consoleApi'
import { ErpStatusBadge } from './DevicesPage'

function formatTime(iso?: string | null): string {
  if (!iso) return '-'
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('zh-CN', { hour12: false })
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function DeviceDetailPage() {
  const { uuid } = useParams<{ uuid: string }>()
  const navigate = useNavigate()

  const [device, setDevice] = useState<DeviceListItem | null>(null)
  const [timeline, setTimeline] = useState<TimelineEvent[]>([])
  const [inspections, setInspections] = useState<
    Array<{ uuid: string; completed_at: string; grade?: string | null; status: string; counts: Record<string, number> }>
  >([])
  const [attachments, setAttachments] = useState<DeviceAttachment[]>([])
  const [selectedInspection, setSelectedInspection] = useState<InspectionDetail | null>(null)
  const [loadingInspection, setLoadingInspection] = useState(false)
  const [retryingSync, setRetryingSync] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const selectInspection = useCallback(async (inspUuid: string) => {
    setLoadingInspection(true)
    try {
      const detail = await getInspectionDetail(inspUuid)
      setSelectedInspection(detail)
    } catch (err) {
      if (err instanceof ConsoleApiError && err.status === 401) {
        navigate('/console/login', { replace: true })
        return
      }
      setError(err instanceof Error ? err.message : '加载质检报告详情失败')
    } finally {
      setLoadingInspection(false)
    }
  }, [navigate])

  const loadAll = useCallback(async () => {
    if (!uuid) return
    setLoading(true)
    setError(null)
    try {
      const [profileRes, timelineRes, inspRes, attRes] = await Promise.all([
        getDeviceProfile(uuid),
        getDeviceTimeline(uuid, null, 50),
        getDeviceInspections(uuid, 30),
        getDeviceAttachments(uuid, 50),
      ])
      setDevice(profileRes)
      setTimeline(timelineRes.items)
      setInspections(inspRes.items)
      setAttachments(attRes.items)
      if (inspRes.items.length > 0) {
        await selectInspection(inspRes.items[0].uuid)
      } else {
        setSelectedInspection(null)
      }
    } catch (err) {
      if (err instanceof ConsoleApiError && err.status === 401) {
        navigate('/console/login', { replace: true })
        return
      }
      setError(err instanceof Error ? err.message : '加载设备详情失败')
    } finally {
      setLoading(false)
    }
  }, [uuid, navigate, selectInspection])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  const handleRetrySync = async () => {
    if (!selectedInspection) return
    setRetryingSync(true)
    try {
      await retryErpSync(selectedInspection.uuid)
      await selectInspection(selectedInspection.uuid)
    } catch (err) {
      setError(err instanceof Error ? err.message : '手动重推失败')
    } finally {
      setRetryingSync(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-[#94A3B8]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#22C55E]" />
        正在加载设备生命周期...
      </div>
    )
  }

  if (error || !device) {
    return (
      <div className="space-y-4">
        <Link
          to="/console/devices"
          className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> 返回设备列表
        </Link>
        <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-4 text-xs text-[#FCA5A5]">
          <AlertCircle className="h-4 w-4 text-[#EF4444]" />
          <span>{error || '设备不存在'}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            to="/console/devices"
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#334155] bg-[#1B2336] px-2.5 py-1.5 text-xs text-[#CBD5E1] hover:bg-[#272F42] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            返回列表
          </Link>
          <div>
            <h1 className="font-mono text-lg font-semibold text-white">
              {device.imei || device.serial_number || device.uuid}
            </h1>
            <p className="text-xs text-[#94A3B8]">
              {[device.marketing_name || device.product_type, device.color, device.storage_label, device.sku]
                .filter(Boolean)
                .join(' · ') || '设备档案'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadAll()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#334155] bg-[#1B2336] px-3 py-1.5 text-xs text-[#E2E8F0] hover:bg-[#272F42]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          刷新档案
        </button>
      </div>

      {/* Hardware Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#334155]/70 bg-[#1B2336] p-4">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <Smartphone className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
            设备标识
          </div>
          <dl className="mt-2 space-y-1 font-mono text-xs">
            <div className="flex justify-between">
              <dt className="text-[#94A3B8]">IMEI</dt>
              <dd className="text-white">{device.imei || '-'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#94A3B8]">IMEI2</dt>
              <dd className="text-[#CBD5E1]">{device.imei2 || '-'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#94A3B8]">SN</dt>
              <dd className="text-white">{device.serial_number || '-'}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-[#334155]/70 bg-[#1B2336] p-4">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <Battery className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
            电池与硬件
          </div>
          <dl className="mt-2 space-y-1 font-mono text-xs">
            <div className="flex justify-between">
              <dt className="text-[#94A3B8]">电池健康</dt>
              <dd className="text-white">
                {device.battery_capacity != null ? `${device.battery_capacity}%` : '-'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#94A3B8]">充电循环</dt>
              <dd className="text-white">{device.cycle_count ?? '-'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#94A3B8]">SKU</dt>
              <dd className="text-[#CBD5E1]">{device.sku || '-'}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-[#334155]/70 bg-[#1B2336] p-4">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <ShieldCheck className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
            锁状态 (OEM / MDM / iCloud)
          </div>
          <dl className="mt-2 space-y-1 font-mono text-xs">
            <div className="flex justify-between">
              <dt className="text-[#94A3B8]">OEM</dt>
              <dd className="text-white">{device.oem_status || '-'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#94A3B8]">MDM</dt>
              <dd className="text-white">{device.mdm_status || '-'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#94A3B8]">iCloud</dt>
              <dd className="text-white">{device.icloud_status || '-'}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-[#334155]/70 bg-[#1B2336] p-4">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <ClipboardList className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
            最近记录
          </div>
          <dl className="mt-2 space-y-1 font-mono text-xs">
            <div className="flex justify-between">
              <dt className="text-[#94A3B8]">最新评级</dt>
              <dd className="font-semibold text-[#4ADE80]">{device.latest_grade || '-'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#94A3B8]">创建时间</dt>
              <dd className="text-[#CBD5E1]">{formatTime(device.created_at)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#94A3B8]">最近上报</dt>
              <dd className="text-[#CBD5E1]">{formatTime(device.last_seen_at)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Main Split: Inspection Report Viewer + Timeline & Attachments */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Inspection Report Panel (2 cols) */}
        <section className="space-y-4 rounded-xl border border-[#334155]/70 bg-[#1B2336] p-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#334155]/60 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-white">质检报告详情</h2>
              <p className="text-[11px] text-[#94A3B8]">共 {inspections.length} 份历史质检记录</p>
            </div>
            {selectedInspection && (
              <div className="flex flex-wrap items-center gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() => void downloadInspectionJson(selectedInspection.uuid, device.imei)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#22C55E] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#16A34A]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  下载报告 JSON
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-[#E2E8F0] hover:bg-[#272F42]"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  打印 / 导出 PDF
                </button>
              </div>
            )}
          </div>

          {/* Inspection Selector Tabs */}
          {inspections.length > 1 && (
            <div className="flex flex-wrap gap-2 print:hidden">
              {inspections.map((insp, idx) => (
                <button
                  key={insp.uuid}
                  type="button"
                  onClick={() => void selectInspection(insp.uuid)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    selectedInspection?.uuid === insp.uuid
                      ? 'border-[#22C55E] bg-[#22C55E]/15 text-[#4ADE80]'
                      : 'border-[#334155] bg-[#0F172A] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  #{inspections.length - idx} · {insp.grade || '-'} · {formatTime(insp.completed_at)}
                </button>
              ))}
            </div>
          )}

          {loadingInspection ? (
            <div className="py-12 text-center text-xs text-[#94A3B8]">
              <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#22C55E]" />
              正在加载质检明细...
            </div>
          ) : !selectedInspection ? (
            <div className="py-12 text-center text-xs text-[#94A3B8]">该设备尚无质检报告</div>
          ) : (
            <div className="space-y-4">
              {/* ERP Sync Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#334155]/60 bg-[#0F172A]/80 px-3.5 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[#94A3B8]">ERP 同步状态：</span>
                  <ErpStatusBadge status={selectedInspection.erp_sync?.status} />
                  {selectedInspection.erp_sync?.synced_at && (
                    <span className="font-mono text-[11px] text-[#94A3B8]">
                      完成于 {formatTime(selectedInspection.erp_sync.synced_at)}
                    </span>
                  )}
                  {selectedInspection.erp_sync?.last_error && (
                    <span className="font-mono text-[11px] text-[#FCA5A5]">
                      错误: {selectedInspection.erp_sync.last_error}
                    </span>
                  )}
                </div>
                {selectedInspection.erp_sync && selectedInspection.erp_sync.status !== 'synced' && (
                  <button
                    type="button"
                    disabled={retryingSync}
                    onClick={() => void handleRetrySync()}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2.5 py-1 text-[11px] font-medium text-[#FBBF24] hover:bg-[#F59E0B]/25 disabled:opacity-50 print:hidden"
                  >
                    <RefreshCw className={`h-3 w-3 ${retryingSync ? 'animate-spin' : ''}`} />
                    手动重试同步
                  </button>
                )}
              </div>

              {/* Counts */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(['passed', 'failed', 'skipped', 'unknown'] as const).map((k) => (
                  <div key={k} className="rounded-lg bg-[#0F172A]/70 px-3 py-2">
                    <div className="text-[11px] text-[#94A3B8] uppercase">{k}</div>
                    <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-white">
                      {selectedInspection.counts?.[k] ?? 0}
                    </div>
                  </div>
                ))}
              </div>

              {/* Items Table */}
              {selectedInspection.items.length > 0 ? (
                <div className="overflow-hidden rounded-lg border border-[#334155]/60">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#334155]/60 bg-[#0F172A]/60 text-[11px] text-[#94A3B8]">
                        <th className="px-3 py-2">检测项目</th>
                        <th className="px-3 py-2">类型</th>
                        <th className="px-3 py-2">状态</th>
                        <th className="px-3 py-2">备注</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#334155]/40">
                      {selectedInspection.items.map((item) => (
                        <tr key={`${item.item_type}-${item.item_key}-${item.sequence}`}>
                          <td className="px-3 py-2 font-medium text-[#E2E8F0]">
                            {item.title || item.item_key}
                          </td>
                          <td className="px-3 py-2 font-mono text-[11px] text-[#94A3B8]">
                            {item.item_type}
                          </td>
                          <td className="px-3 py-2">
                            {item.status === 'pass' ? (
                              <span className="inline-flex items-center gap-1 text-[#4ADE80]">
                                <CheckCircle2 className="h-3.5 w-3.5" /> 通过
                              </span>
                            ) : item.status === 'fail' ? (
                              <span className="inline-flex items-center gap-1 text-[#F87171]">
                                <XCircle className="h-3.5 w-3.5" /> 失败
                              </span>
                            ) : (
                              <span className="text-[#94A3B8]">{item.status}</span>
                            )}
                          </td>
                          <td className="px-3 py-2 text-[#94A3B8]">{item.remark || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <details className="rounded-lg border border-[#334155]/60 bg-[#0F172A]/60 p-3">
                  <summary className="cursor-pointer text-xs font-medium text-[#CBD5E1]">
                    查看原始质检报文 JSON（明细异步解析中或为空）
                  </summary>
                  <pre className="mt-2 max-h-96 overflow-auto font-mono text-[11px] text-[#94A3B8]">
                    {JSON.stringify(selectedInspection.report, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          )}
        </section>

        {/* Right Column: Attachments + Timeline */}
        <div className="space-y-5">
          {/* COS Attachments */}
          <section className="rounded-xl border border-[#334155]/70 bg-[#1B2336] p-4">
            <div className="mb-3 flex items-center justify-between border-b border-[#334155]/60 pb-2.5">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-white">
                <ImageIcon className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
                COS 附件 ({attachments.length})
              </h2>
            </div>
            {attachments.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#94A3B8]">暂无关联附件</p>
            ) : (
              <div className="space-y-2.5">
                {attachments.map((att) => (
                  <div
                    key={att.uuid}
                    className="rounded-lg border border-[#334155]/60 bg-[#0F172A]/70 p-2.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate font-medium text-white">{att.filename}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-[#94A3B8]">
                          {att.category} · {formatBytes(att.size_bytes)}
                        </div>
                      </div>
                      {att.download_url && (
                        <a
                          href={att.download_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#22C55E]/15 px-2 py-1 text-[11px] font-medium text-[#4ADE80] hover:bg-[#22C55E]/25"
                        >
                          查看
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Lifecycle Timeline */}
          <section className="rounded-xl border border-[#334155]/70 bg-[#1B2336] p-4">
            <h2 className="mb-3 border-b border-[#334155]/60 pb-2.5 text-sm font-semibold text-white">
              生命周期时间线 ({timeline.length})
            </h2>
            <ol className="space-y-3">
              {timeline.map((ev, idx) => (
                <li
                  key={`${ev.kind}-${ev.uuid}-${idx}`}
                  className="relative border-l border-[#334155] pl-3.5 text-xs"
                >
                  <span className="absolute top-1 -left-1.5 h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 font-medium text-white">
                      {ev.kind === 'component' && <Wrench className="h-3 w-3 text-[#F59E0B]" />}
                      {ev.kind === 'snapshot' && <Cpu className="h-3 w-3 text-[#38BDF8]" />}
                      {ev.kind === 'inspection' && <ClipboardList className="h-3 w-3 text-[#22C55E]" />}
                      {ev.kind === 'attachment' && <ImageIcon className="h-3 w-3 text-[#A78BFA]" />}
                      {ev.kind === 'component'
                        ? `部件更换 (${ev.part})`
                        : ev.kind === 'snapshot'
                          ? '设备快照采集'
                          : ev.kind === 'inspection'
                            ? '质检报告'
                            : '附件上传'}
                    </span>
                    <span className="font-mono text-[10px] text-[#94A3B8]">
                      {formatTime(ev.moment)}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[11px] text-[#94A3B8]">
                    {ev.uuid}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  )
}
