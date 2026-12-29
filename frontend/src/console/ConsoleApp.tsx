import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { App as AntdApp, ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import {
  CONSOLE_TOKEN_KEY,
  getStoredToken,
  subscribeConsoleSessionExpired,
} from './api/session'
import { ConsoleLayout } from './components/ConsoleLayout'
import {
  useConsoleTheme,
  type ConsoleThemePreference,
} from './hooks/useSystemTheme'
import { CatalogPage } from './pages/catalog/CatalogPage'
import { DashboardPage } from './pages/dashboard/DashboardPage'
import { DeviceDetailPage } from './pages/devices/DeviceDetailPage'
import { DevicesPage } from './pages/devices/DevicesPage'
import { ErpSyncPage } from './pages/erp-sync/ErpSyncPage'
import { ConsoleLoginPage } from './pages/login/ConsoleLoginPage'
import { RequestLogsPage } from './pages/logs/RequestLogsPage'
import { WorkerLogsPage } from './pages/logs/WorkerLogsPage'
import { SettingsPage } from './pages/settings/SettingsPage'
import { VppPage } from './pages/vpp/VppPage'
import { createConsoleTheme } from './theme/consoleTheme'

function RequireConsoleAuth({
  children,
  themePreference,
  onThemePreferenceChange,
}: {
  children: ReactNode
  themePreference: ConsoleThemePreference
  onThemePreferenceChange: (next: ConsoleThemePreference) => void
}) {
  if (!getStoredToken()) {
    return <Navigate to="/console/login" replace />
  }
  return (
    <ConsoleLayout
      themePreference={themePreference}
      onThemePreferenceChange={onThemePreferenceChange}
    >
      {children}
    </ConsoleLayout>
  )
}

export default function ConsoleApp() {
  const navigate = useNavigate()
  const location = useLocation()
  const locationRef = useRef(location)
  const redirectingRef = useRef(false)
  const { preference, setPreference, resolvedTheme } = useConsoleTheme()
  const themeConfig = useMemo(() => createConsoleTheme(resolvedTheme), [resolvedTheme])

  useEffect(() => {
    locationRef.current = location
    if (location.pathname === '/console/login') {
      redirectingRef.current = false
    }
  }, [location])

  useEffect(() => {
    const redirectToLogin = (expired: boolean) => {
      if (locationRef.current.pathname === '/console/login' || redirectingRef.current) {
        return
      }
      redirectingRef.current = true
      const from = `${locationRef.current.pathname}${locationRef.current.search}`
      navigate('/console/login', {
        replace: true,
        state: expired ? { expired: true, from } : { from },
      })
    }

    const unsubscribe = subscribeConsoleSessionExpired(() => {
      redirectToLogin(true)
    })

    const handleStorage = (e: StorageEvent) => {
      if (e.key === CONSOLE_TOKEN_KEY && !e.newValue) {
        redirectToLogin(false)
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => {
      unsubscribe()
      window.removeEventListener('storage', handleStorage)
    }
  }, [navigate])

  useEffect(() => {
    const root = document.documentElement
    const prevScheme = root.style.colorScheme
    const hadDark = root.classList.contains('dark')
    root.style.colorScheme = resolvedTheme
    root.classList.toggle('dark', resolvedTheme === 'dark')
    return () => {
      root.style.colorScheme = prevScheme
      root.classList.toggle('dark', hadDark)
    }
  }, [resolvedTheme])

  return (
    <ConfigProvider locale={zhCN} theme={themeConfig}>
      <AntdApp>
        <Routes>
          <Route
            path="/login"
            element={
              <ConsoleLoginPage
                resolvedTheme={resolvedTheme}
                themePreference={preference}
                onThemePreferenceChange={setPreference}
              />
            }
          />
          <Route
            path="/dashboard"
            element={
              <RequireConsoleAuth
                themePreference={preference}
                onThemePreferenceChange={setPreference}
              >
                <DashboardPage />
              </RequireConsoleAuth>
            }
          />
          <Route
            path="/devices"
            element={
              <RequireConsoleAuth
                themePreference={preference}
                onThemePreferenceChange={setPreference}
              >
                <DevicesPage />
              </RequireConsoleAuth>
            }
          />
          <Route
            path="/devices/:uuid"
            element={
              <RequireConsoleAuth
                themePreference={preference}
                onThemePreferenceChange={setPreference}
              >
                <DeviceDetailPage />
              </RequireConsoleAuth>
            }
          />
          <Route
            path="/erp-sync"
            element={
              <RequireConsoleAuth
                themePreference={preference}
                onThemePreferenceChange={setPreference}
              >
                <ErpSyncPage />
              </RequireConsoleAuth>
            }
          />
          <Route
            path="/catalog"
            element={
              <RequireConsoleAuth
                themePreference={preference}
                onThemePreferenceChange={setPreference}
              >
                <CatalogPage />
              </RequireConsoleAuth>
            }
          />
          <Route
            path="/logs"
            element={
              <RequireConsoleAuth
                themePreference={preference}
                onThemePreferenceChange={setPreference}
              >
                <RequestLogsPage />
              </RequireConsoleAuth>
            }
          />
          <Route
            path="/worker-logs"
            element={
              <RequireConsoleAuth
                themePreference={preference}
                onThemePreferenceChange={setPreference}
              >
                <WorkerLogsPage />
              </RequireConsoleAuth>
            }
          />
          <Route path="/vpp" element={<Navigate to="/console/vpp/tasks" replace />} />
          <Route
            path="/vpp/tasks"
            element={
              <RequireConsoleAuth
                themePreference={preference}
                onThemePreferenceChange={setPreference}
              >
                <VppPage section="tasks" />
              </RequireConsoleAuth>
            }
          />
          <Route
            path="/vpp/licenses"
            element={
              <RequireConsoleAuth
                themePreference={preference}
                onThemePreferenceChange={setPreference}
              >
                <VppPage section="licenses" />
              </RequireConsoleAuth>
            }
          />
          <Route
            path="/vpp/apps"
            element={
              <RequireConsoleAuth
                themePreference={preference}
                onThemePreferenceChange={setPreference}
              >
                <VppPage section="apps" />
              </RequireConsoleAuth>
            }
          />
          <Route
            path="/settings"
            element={
              <RequireConsoleAuth
                themePreference={preference}
                onThemePreferenceChange={setPreference}
              >
                <SettingsPage />
              </RequireConsoleAuth>
            }
          />
          <Route path="*" element={<Navigate to="/console/dashboard" replace />} />
        </Routes>
      </AntdApp>
    </ConfigProvider>
  )
}
