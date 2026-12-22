import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { getStoredToken } from './consoleApi'
import { ConsoleLayout } from './ConsoleLayout'
import { ConsoleLoginPage } from './ConsoleLoginPage'
import { DeviceDetailPage } from './DeviceDetailPage'
import { DevicesPage } from './DevicesPage'
import { ErpSyncPage } from './ErpSyncPage'
import { RequestLogsPage } from './RequestLogsPage'

function RequireConsoleAuth({ children }: { children: ReactNode }) {
  if (!getStoredToken()) {
    return <Navigate to="/console/login" replace />
  }
  return <ConsoleLayout>{children}</ConsoleLayout>
}

export default function ConsoleApp() {
  return (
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
  )
}
