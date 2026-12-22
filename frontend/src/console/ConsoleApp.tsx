import { useEffect, useMemo, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { App as AntdApp, ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { getStoredToken } from './api/session'
import { ConsoleLayout } from './components/ConsoleLayout'
import { useSystemTheme } from './hooks/useSystemTheme'
import { DeviceDetailPage } from './pages/devices/DeviceDetailPage'
import { DevicesPage } from './pages/devices/DevicesPage'
import { ErpSyncPage } from './pages/erp-sync/ErpSyncPage'
import { ConsoleLoginPage } from './pages/login/ConsoleLoginPage'
import { RequestLogsPage } from './pages/logs/RequestLogsPage'
import { createConsoleTheme } from './theme/consoleTheme'

function RequireConsoleAuth({ children }: { children: ReactNode }) {
  if (!getStoredToken()) {
    return <Navigate to="/console/login" replace />
  }
  return <ConsoleLayout>{children}</ConsoleLayout>
}

export default function ConsoleApp() {
  const systemTheme = useSystemTheme()
  const themeConfig = useMemo(() => createConsoleTheme(systemTheme), [systemTheme])

  useEffect(() => {
    const prev = document.documentElement.style.colorScheme
    document.documentElement.style.colorScheme = systemTheme
    return () => {
      document.documentElement.style.colorScheme = prev
    }
  }, [systemTheme])

  return (
    <ConfigProvider locale={zhCN} theme={themeConfig}>
      <AntdApp>
        <Routes>
          <Route path="/login" element={<ConsoleLoginPage />} />
          <Route
            path="/devices"
            element={
              <RequireConsoleAuth>
                <DevicesPage />
              </RequireConsoleAuth>
            }
          />
          <Route
            path="/devices/:uuid"
            element={
              <RequireConsoleAuth>
                <DeviceDetailPage />
              </RequireConsoleAuth>
            }
          />
          <Route
            path="/erp-sync"
            element={
              <RequireConsoleAuth>
                <ErpSyncPage />
              </RequireConsoleAuth>
            }
          />
          <Route
            path="/logs"
            element={
              <RequireConsoleAuth>
                <RequestLogsPage />
              </RequireConsoleAuth>
            }
          />
          <Route path="*" element={<Navigate to="/console/devices" replace />} />
        </Routes>
      </AntdApp>
    </ConfigProvider>
  )
}
