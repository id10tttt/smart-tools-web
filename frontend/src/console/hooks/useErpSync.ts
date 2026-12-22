import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConsoleApiError } from '../api/client'
import { listErpSync, retryErpSync } from '../api/operations'
import type { ErpSyncOverview } from '../api/types'

export function useErpSync() {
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
      const res = await listErpSync(statusFilter, 80, 1)
      setData(res)
    } catch (err) {
      if (err instanceof ConsoleApiError && err.status === 401) {
        navigate('/console/login', { replace: true })
        return
      }
      setError(err instanceof Error ? err.message : '加载同步状态失败')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, navigate])

  useEffect(() => {
    void load()
  }, [load])

  const retry = useCallback(
    async (inspectionId: string) => {
      setRetryingId(inspectionId)
      setError(null)
      try {
        await retryErpSync(inspectionId)
        await load()
      } catch (err) {
        setError(err instanceof Error ? err.message : '重试失败')
      } finally {
        setRetryingId(null)
      }
    },
    [load]
  )

  return {
    data,
    statusFilter,
    setStatusFilter,
    loading,
    retryingId,
    error,
    refresh: load,
    retry,
  }
}
