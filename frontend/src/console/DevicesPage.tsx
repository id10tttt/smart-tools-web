import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Loader2,
  Paperclip,
  RefreshCw,
  Search,
  Smartphone,
  XCircle,
} from 'lucide-react'
import { ConsoleApiError, listDevices, type DeviceListItem } from './consoleApi'

function formatTime(iso?: string | null): string {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('zh-CN', { hour12: false })
}

export function ErpStatusBadge({ status }: { status?: string | null }) {
  if (!status) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#334155]/60 px-2 py-0.5 text-[11px] font-medium text-[#94A3B8]">
        未上报
      </span>
    )
  }
  if (status === 'synced') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#22C55E]/15 px-2 py-0.5 text-[11px] font-medium text-[#4ADE80]">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        已同步
      </span>
    )
  }
  if (status === 'failed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#EF4444]/15 px-2 py-0.5 text-[11px] font-medium text-[#F87171]">
        <XCircle className="h-3 w-3" aria-hidden="true" />
        同步失败
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/15 px-2 py-0.5 text-[11px] font-medium text-[#FBBF24]">
      <Clock className="h-3 w-3" aria-hidden="true" />
      {status === 'running' ? '同步中' : '待同步'}
    </span>
  )
}

export function DevicesPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<DeviceListItem[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [erpStatus, setErpStatus] = useState('')

  const load = useCallback(
    async (cursor: string | null = null, append = false) => {
      if (append) setLoadingMore(true)
      else setLoading(true)
      setError(null)
      try {
        const res = await listDevices({
          q: query || undefined,
          erp_status: erpStatus || undefined,
          cursor,
          limit: 30,
        })
        setItems((prev) => (append ? [...prev, ...res.items] : res.items))
        setNextCursor(res.next_cursor)
      } catch (err) {
        if (err instanceof ConsoleApiError && err.status === 401) {
          navigate('/console/login', { replace: true })
          return
        }
        setError(err instanceof Error ? err.message : '加载设备列表失败')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [query, erpStatus, navigate]
  )

  useEffect(() => {
    void load(null, false)
  }, [load])

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    setQuery(searchInput.trim())
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold text-white">设备与 IMEI 档案</h1>
          <p className="text-xs text-[#94A3B8]">
            默认按创建时间倒序排列，点击任意 IMEI 查看完整生命周期、质检报告与 COS 附件
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load(null, false)}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-lg border border-[#334155] bg-[#1B2336] px-3 py-1.5 text-xs font-medium text-[#E2E8F0] transition-colors hover:bg-[#272F42] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          刷新
        </button>
      </div>

      {/* Filters */}
      <form
        onSubmit={handleSearch}
        className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#334155]/70 bg-[#1B2336] p-3"
      >
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="搜索 IMEI / SN / 机型 / SKU..."
            className="w-full rounded-lg border border-[#334155] bg-[#0F172A] py-1.5 pr-3 pl-9 font-mono text-xs text-white placeholder-[#64748B] outline-none focus:border-[#22C55E]"
          />
        </div>

        <select
          aria-label="ERP 同步状态筛选"
          value={erpStatus}
          onChange={(e) => setErpStatus(e.target.value)}
          className="cursor-pointer rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-1.5 text-xs text-[#E2E8F0] outline-none focus:border-[#22C55E]"
        >
          <option value="">全部 ERP 同步状态</option>
          <option value="synced">已同步</option>
          <option value="pending">待同步</option>
          <option value="failed">同步失败</option>
        </select>

        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-[#22C55E] px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#16A34A]"
        >
          查询
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#FCA5A5]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#334155]/70 bg-[#1B2336]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155]/70 bg-[#0F172A]/60 text-[11px] font-medium tracking-wider text-[#94A3B8] uppercase">
                <th className="px-4 py-3">IMEI / 序列号</th>
                <th className="px-4 py-3">机型与规格</th>
                <th className="px-4 py-3">最新评级</th>
                <th className="px-4 py-3">质检 / 附件</th>
                <th className="px-4 py-3">ERP 同步</th>
                <th className="px-4 py-3">创建时间 (DESC)</th>
                <th className="px-4 py-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]/50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-[#94A3B8]">
                    <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#22C55E]" />
                    正在加载设备档案...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-[#94A3B8]">
                    <Smartphone className="mx-auto mb-2 h-6 w-6 opacity-40" />
                    暂无匹配的设备记录
                  </td>
                </tr>
              ) : (
                items.map((dev) => (
                  <tr
                    key={dev.uuid}
                    onClick={() => navigate(`/console/devices/${dev.uuid}`)}
                    className="cursor-pointer transition-colors hover:bg-[#272F42]/70"
                  >
                    <td className="px-4 py-3 font-mono tabular-nums">
                      <div className="font-medium text-white">{dev.imei || '无 IMEI'}</div>
                      <div className="text-[11px] text-[#94A3B8]">
                        SN: {dev.serial_number || '-'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#E2E8F0]">
                        {dev.marketing_name || dev.product_type || '未映射机型'}
                      </div>
                      <div className="text-[11px] text-[#94A3B8]">
                        {[dev.color, dev.storage_label, dev.sku].filter(Boolean).join(' · ') || '-'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {dev.latest_grade ? (
                        <span className="inline-flex rounded-md bg-[#22C55E]/15 px-2 py-0.5 font-mono text-xs font-semibold text-[#4ADE80]">
                          {dev.latest_grade}
                        </span>
                      ) : (
                        <span className="text-[#64748B]">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#CBD5E1]">
                      <span>{dev.inspections_count} 份报告</span>
                      <span className="mx-1.5 text-[#475569]">/</span>
                      <span className="inline-flex items-center gap-1 text-[#94A3B8]">
                        <Paperclip className="h-3 w-3" aria-hidden="true" />
                        {dev.attachments_count}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <ErpStatusBadge status={dev.erp_sync_status} />
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-[#94A3B8]">
                      {formatTime(dev.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/console/devices/${dev.uuid}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#22C55E] hover:bg-[#22C55E]/10"
                      >
                        详情
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {nextCursor && (
          <div className="border-t border-[#334155]/60 p-3 text-center">
            <button
              type="button"
              disabled={loadingMore}
              onClick={() => void load(nextCursor, true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#334155] bg-[#0F172A] px-4 py-1.5 text-xs font-medium text-[#E2E8F0] hover:bg-[#272F42] disabled:opacity-50"
            >
              {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              加载更多
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
