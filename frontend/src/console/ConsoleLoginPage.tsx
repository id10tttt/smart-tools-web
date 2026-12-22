import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Loader2, Lock, ShieldCheck, Smartphone } from 'lucide-react'
import { ConsoleApiError, loginWithErp } from './consoleApi'

export function ConsoleLoginPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password) {
      setError('请输入 ERP 用户名和密码')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await loginWithErp(username, password)
      navigate('/console/devices', { replace: true })
    } catch (err) {
      setError(err instanceof ConsoleApiError ? err.message : '登录失败，请检查网络或账号')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0F172A] px-4 py-12 text-[#F8FAFC]">
      <div className="w-full max-w-md rounded-2xl border border-[#334155] bg-[#1B2336] p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#22C55E]/15 text-[#22C55E]">
            <Smartphone className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-white">Smart Tools 内部控制台</h1>
            <p className="text-xs text-[#94A3B8]">设备 IMEI 生命周期 · 质检报告 · ERP 同步监控</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="console-username" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
              ERP 账号
            </label>
            <input
              id="console-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="输入与 ERP / PDA 一致的用户名"
              className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] outline-none transition-colors focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/25"
            />
          </div>

          <div>
            <label htmlFor="console-password" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
              密码
            </label>
            <input
              id="console-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="输入 ERP 登录密码"
              className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] outline-none transition-colors focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/25"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2.5 text-xs text-[#FCA5A5]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#16A34A] focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:ring-offset-2 focus:ring-offset-[#1B2336] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                正在通过 RSA 加密校验...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                登录内部控制台
              </>
            )}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-[#334155]/70 pt-4 text-xs text-[#94A3B8]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
            全量 POST RSA-2048 加密传输
          </span>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-[#CBD5E1] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            返回官网
          </Link>
        </div>
      </div>
    </div>
  )
}
