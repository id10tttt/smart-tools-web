import { useState, type ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Activity,
  ExternalLink,
  LogOut,
  Menu,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react'
import { clearConsoleSession, getStoredUser } from './consoleApi'

interface ConsoleLayoutProps {
  children: ReactNode
}

const NAV_ITEMS = [
  { to: '/console/devices', label: '设备与 IMEI', icon: Smartphone },
  { to: '/console/erp-sync', label: 'ERP 同步监控', icon: RefreshCw },
  { to: '/console/logs', label: 'API 请求日志', icon: Activity },
]

export function ConsoleLayout({ children }: ConsoleLayoutProps) {
  const navigate = useNavigate()
  const user = getStoredUser()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    clearConsoleSession()
    navigate('/console/login', { replace: true })
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center gap-2.5 border-b border-[#334155]/70 px-4 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#22C55E]/15 text-[#22C55E]">
            <Smartphone className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-white">Smart Tools Console</div>
            <div className="truncate font-mono text-[11px] text-[#94A3B8]">IMEI Lifecycle Ops</div>
          </div>
        </div>

        <nav aria-label="内部控制台导航" className="space-y-1 p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#22C55E]/15 text-[#22C55E]'
                    : 'text-[#CBD5E1] hover:bg-[#272F42] hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[#334155]/70 p-3">
        <div className="rounded-lg bg-[#0F172A]/80 px-3 py-2 text-xs">
          <div className="flex items-center gap-1.5 text-[#22C55E]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium">RSA + JWT 已启用</span>
          </div>
          <div className="mt-1 truncate text-[#94A3B8]">
            当前账号：<span className="font-mono text-[#E2E8F0]">{user?.name || user?.username || '已登录'}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-[#94A3B8] transition-colors hover:bg-[#272F42] hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            公开官网
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/15"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            退出
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[#0F172A] text-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-[#334155]/70 bg-[#1B2336] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 bg-[#1B2336] shadow-2xl">
            <button
              type="button"
              aria-label="关闭导航"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 cursor-pointer rounded-md p-1.5 text-[#94A3B8] hover:bg-[#272F42] hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-12 items-center justify-between border-b border-[#334155]/70 bg-[#0F172A]/90 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            aria-label="打开导航"
            onClick={() => setMobileOpen(true)}
            className="cursor-pointer rounded-lg p-1.5 text-[#CBD5E1] hover:bg-[#1B2336]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="text-sm font-semibold text-white">Smart Tools Console</span>
          <div className="w-8" />
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
