import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Clock, Loader2, RefreshCw, RotateCcw, XCircle } from 'lucide-react'
import { ConsoleApiError, listErpSync, retryErpSync, type ErpSyncOverview } from './consoleApi'
import { ErpStatusBadge } from './DevicesPage'

function formatTime(iso?: string | null): string {
  if (!iso) return '-'
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('zh-CN', { hour12: false })
}

export function ErpSyncPage() {
  const navigate = useNavigate()
  const [data, setData] = useState<ErpSyncOverview | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [retryingId, setRetryingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listErpSync(statusFilter, 100)
      setData(res)
    } catch (err) {
      if (err instanceof ConsoleApiError && err.status === 401) {
        navigate('/console/login', { replace: true })
        return
      }
      setError(err instanceof Error ? err.message : '加载 ERP 同步状态失败')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, navigate])

  useEffect(() => {
    void load()
  }, [load])

  const handleRetry = async (inspectionId: string) => {
    setRetryingId(inspectionId)
    setError(null)
    try {
      await retryErpSync(inspectionId)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : '手动重试失败')
    } finally {
      setRetryingId(null)
    }
  }

  const countBy = (st: string) => data?.summary.find((s) => s.status === st)?.count ?? 0

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-white">ERP 质检报告同步监控</h1>
          <p className="text-xs text-[#94A3B8]">
            Celery 独立限流队列单向推送质检报告（RSA+JWT 认证），支持对异常任务手动重置重推
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#334155] bg-[#1B2336] px-3 py-1.5 text-xs font-medium text-[#E2E8F0] hover:bg-[#272F42] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          刷新状态
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#334155]/70 bg-[#1B2336] p-4">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <CheckCircle2 className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
            已同步 (Synced)
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#4ADE80]">
            {countBy('synced')}
          </div>
        </div>
        <div className="rounded-xl border border-[#334155]/70 bg-[#1B2336] p-4">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <Clock className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
            待同步 / 进行中 (Pending)
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#FBBF24]">
            {countBy('pending') + countBy('running')}
          </div>
        </div>
        <div className="rounded-xl border border-[#334155]/70 bg-[#1B2336] p-4">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <XCircle className="h-4 w-4 text-[#EF4444]" aria-hidden="true" />
            同步失败 (Failed)
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#F87171]">
            {countBy('failed')}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: '全部记录' },
          { key: 'failed', label: '仅失败' },
          { key: 'pending', label: '待同步' },
          { key: 'synced', label: '已同步' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              statusFilter === tab.key
                ? 'border-[#22C55E] bg-[#22C55E]/15 text-[#4ADE80]'
                : 'border-[#334155] bg-[#1B2336] text-[#94A3B8] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#FCA5A5]">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
          <span>{error}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#334155]/70 bg-[#1B2336]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155]/70 bg-[#0F172A]/60 text-[11px] font-medium tracking-wider text-[#94A3B8] uppercase">
                <th className="px-4 py-3">IMEI / 序列号</th>
                <th className="px-4 py-3">评级</th>
                <th className="px-4 py-3">同步状态</th>
                <th className="px-4 py-3">重试 / HTTP</th>
                <th className="px-4 py-3">错误信息</th>
                <th className="px-4 py-3">同步 / 创建时间</th>
                <th className="px-4 py-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]/50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-[#94A3B8]">
                    <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#22C55E]" />
                    正在加载同步队列...
                  </td>
                </tr>
              ) : !data || data.items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-[#94A3B8]">
                    当前筛选条件下无同步任务
                  </td>
                </tr>
              ) : (
                data.items.map((item) => (
                  <tr key={item.inspection_id} className="hover:bg-[#272F42]/50">
                    <td className="px-4 py-3 font-mono tabular-nums">
                      <Link
                        to={`/console/devices/${item.device_id}`}
                        className="font-medium text-white hover:text-[#22C55E]"
                      >
                        {item.imei || item.serial_number || item.device_id.slice(0, 8)}
                      </Link>
                      <div className="text-[11px] text-[#94A3B8]">
                        {item.marketing_name || item.serial_number || '-'}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#E2E8F0]">{item.grade || '-'}</td>
                    <td className="px-4 py-3">
                      <ErpStatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#CBD5E1]">
                      第 {item.retry_count} 次 / {item.http_status ?? '-'}
                    </td>
                    <td className="max-w-[260px] truncate px-4 py-3 font-mono text-[11px] text-[#FCA5A5]">
                      {item.last_error || '-'}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-[#94A3B8]">
                      {formatTime(item.synced_at || item.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {item.status !== 'synced' ? (
                        <button
                          type="button"
                          disabled={retryingId === item.inspection_id}
                          onClick={() => void handleRetry(item.inspection_id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2.5 py-1 text-[11px] font-medium text-[#FBBF24] hover:bg-[#F59E0B]/25 disabled:opacity-50"
                        >
                          <RotateCcw
                            className={`h-3 w-3 ${retryingId === item.inspection_id ? 'animate-spin' : ''}`}
                          />
                          手动重试
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#64748B]">已完成</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
