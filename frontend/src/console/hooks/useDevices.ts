import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConsoleApiError } from '../api/client'
import { listDevices } from '../api/devices'
import type { DeviceListItem } from '../api/types'

const DEFAULT_LIMIT = 80

export function useDevices() {
  const navigate = useNavigate()
  const [items, setItems] = useState<DeviceListItem[]>([])
  const [page, setPageState] = useState(1)
  const [limit, setLimitState] = useState(DEFAULT_LIMIT)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [query, setQueryState] = useState('')
  const [erpStatus, setErpStatusState] = useState('')
  const [reportFilter, setReportFilterState] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listDevices({
        q: query || undefined,
        erp_status: erpStatus || undefined,
        has_report:
          reportFilter === 'true'
            ? true
            : reportFilter === 'false'
              ? false
              : undefined,
        page,
        limit,
      })
      setItems(res.items)
      setTotal(res.total)
      setTotalPages(res.total_pages)
    } catch (err) {
      if (err instanceof ConsoleApiError && err.status === 401) {
        navigate('/console/login', { replace: true })
        return
      }
      setError(err instanceof Error ? err.message : '加载设备列表失败')
    } finally {
      setLoading(false)
    }
  }, [query, erpStatus, reportFilter, page, limit, navigate])

  useEffect(() => {
    void load()
  }, [load])

  const setQuery = useCallback((next: string) => {
    setQueryState(next)
    setPageState(1)
  }, [])

  const setErpStatus = useCallback((next: string) => {
    setErpStatusState(next)
    setPageState(1)
  }, [])

  const setReportFilter = useCallback((next: string) => {
    setReportFilterState(next)
    setPageState(1)
  }, [])

  const setLimit = useCallback((next: number) => {
    setLimitState(next)
    setPageState(1)
  }, [])

  return {
    items,
    page,
    limit,
    total,
    totalPages,
    loading,
    error,
    query,
    setQuery,
    erpStatus,
    setErpStatus,
    reportFilter,
    setReportFilter,
    setPage: setPageState,
    setLimit,
    refresh: load,
  }
}
