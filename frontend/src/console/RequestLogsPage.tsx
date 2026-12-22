import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Loader2, RefreshCw, Search } from 'lucide-react'
import { ConsoleApiError, listRequestLogs, type RequestLogItem } from './consoleApi'

function formatTime(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('zh-CN', { hour12: false })
}

function StatusCodeBadge({ code }: { code: number }) {
  const cls =
    code >= 500
      ? 'bg-[#EF4444]/15 text-[#F87171]'
      : code >= 400
        ? 'bg-[#F59E0B]/15 text-[#FBBF24]'
        : 'bg-[#22C55E]/15 text-[#4ADE80]'
  return (
    <span className={`inline-flex rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${cls}`}>
      {code}
    </span>
  )
}

export function RequestLogsPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<RequestLogItem[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [imeiInput, setImeiInput] = useState('')
  const [pathInput, setPathInput] = useState('')
  const [method, setMethod] = useState('')
  const [statusCode, setStatusCode] = useState('')
  const [filters, setFilters] = useState({ imei: '', path: '' })

  const load = useCallback(
    async (cursor: string | null = null, append = false) => {
      if (append) setLoadingMore(true)
      else setLoading(true)
      setError(null)
      try {
        const res = await listRequestLogs({
          imei: filters.imei || undefined,
          path: filters.path || undefined,
          method: method || undefined,
          status_code: statusCode || undefined,
          cursor,
          limit: 50,
        })
        setItems((prev) => (append ? [...prev, ...res.items] : res.items))
        setNextCursor(res.next_cursor)
      } catch (err) {
        if (err instanceof ConsoleApiError && err.status === 401) {
          navigate('/console/login', { replace: true })
          return
        }
        setError(err instanceof Error ? err.message : '加载请求日志失败')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [filters, method, statusCode, navigate]
  )

  useEffect(() => {
    void load(null, false)
  }, [load])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setFilters({ imei: imeiInput.trim(), path: pathInput.trim() })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-white">API 请求审计日志</h1>
          <p className="text-xs text-[#94A3B8]">
            记录每一次 API 请求的方法、路径、调用来源、状态码、耗时与关联 IMEI（按时间倒序，已脱敏）
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load(null, false)}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#334155] bg-[#1B2336] px-3 py-1.5 text-xs font-medium text-[#E2E8F0] hover:bg-[#272F42] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          刷新日志
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#334155]/70 bg-[#1B2336] p-3"
      >
        <div className="relative min-w-[180px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={imeiInput}
            onChange={(e) => setImeiInput(e.target.value)}
            placeholder="按 IMEI 精确筛选..."
            className="w-full rounded-lg border border-[#334155] bg-[#0F172A] py-1.5 pr-3 pl-9 font-mono text-xs text-white placeholder-[#64748B] outline-none focus:border-[#22C55E]"
          />
        </div>

        <input
          type="text"
          value={pathInput}
          onChange={(e) => setPathInput(e.target.value)}
          placeholder="路径包含，如 /client/ios"
          className="min-w-[180px] flex-1 rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-1.5 font-mono text-xs text-white placeholder-[#64748B] outline-none focus:border-[#22C55E]"
        />

        <select
          aria-label="HTTP 方法"
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          className="cursor-pointer rounded-lg border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 font-mono text-xs text-[#E2E8F0] outline-none focus:border-[#22C55E]"
        >
          <option value="">全部方法</option>
          <option value="POST">POST</option>
          <option value="GET">GET</option>
          <option value="DELETE">DELETE</option>
        </select>

        <select
          aria-label="HTTP 状态码"
          value={statusCode}
          onChange={(e) => setStatusCode(e.target.value)}
          className="cursor-pointer rounded-lg border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 font-mono text-xs text-[#E2E8F0] outline-none focus:border-[#22C55E]"
        >
          <option value="">全部状态码</option>
          <option value="200">200</option>
          <option value="201">201</option>
          <option value="400">400</option>
          <option value="401">401</option>
          <option value="409">409</option>
          <option value="413">413</option>
          <option value="422">422</option>
          <option value="500">500</option>
        </select>

        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-[#22C55E] px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#16A34A]"
        >
          筛选
        </button>
      </form>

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
                <th className="px-3.5 py-3">时间</th>
                <th className="px-3.5 py-3">方法 / 路径</th>
                <th className="px-3.5 py-3">状态</th>
                <th className="px-3.5 py-3">耗时</th>
                <th className="px-3.5 py-3">来源</th>
                <th className="px-3.5 py-3">IMEI</th>
                <th className="px-3.5 py-3">错误 / IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]/50 font-mono text-[11px] tabular-nums">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center font-sans text-xs text-[#94A3B8]">
                    <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#22C55E]" />
                    正在加载请求日志...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center font-sans text-xs text-[#94A3B8]">
                    暂无匹配的请求记录
                  </td>
                </tr>
              ) : (
                items.map((log) => (
                  <tr key={log.id} className="hover:bg-[#272F42]/50">
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-[#94A3B8]">
                      {formatTime(log.created_at)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="mr-1.5 font-semibold text-[#38BDF8]">{log.method}</span>
                      <span className="text-[#E2E8F0]">{log.path}</span>
                      {log.query_string && (
                        <span className="text-[#64748B]">?{log.query_string}</span>
                      )}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <StatusCodeBadge code={log.status_code} />
                    </td>
                    <td
                      className={`whitespace-nowrap px-3.5 py-2.5 ${
                        log.duration_ms > 500 ? 'text-[#FBBF24]' : 'text-[#CBD5E1]'
                      }`}
                    >
                      {log.duration_ms.toFixed(1)} ms
                    </td>
                    <td className="px-3.5 py-2.5 text-[#CBD5E1]">{log.source || '-'}</td>
                    <td className="px-3.5 py-2.5 text-white">{log.imei || '-'}</td>
                    <td className="px-3.5 py-2.5">
                      {log.error_code ? (
                        <span className="text-[#FCA5A5]">{log.error_code}</span>
                      ) : (
                        <span className="text-[#64748B]">{log.client_ip || '-'}</span>
                      )}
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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#334155] bg-[#0F172A] px-4 py-1.5 font-sans text-xs font-medium text-[#E2E8F0] hover:bg-[#272F42] disabled:opacity-50"
            >
              {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              加载更早日志
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
