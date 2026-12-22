import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConsoleApiError } from '../api/client'
import { listRequestLogs } from '../api/operations'
import type { RequestLogItem } from '../api/types'

const DEFAULT_LIMIT = 80

export interface LogFilters {
  imei: string
  path: string
  method: string
  statusCode: string
}

export function useRequestLogs() {
  const navigate = useNavigate()
  const [items, setItems] = useState<RequestLogItem[]>([])
  const [page, setPageState] = useState(1)
  const [limit, setLimitState] = useState(DEFAULT_LIMIT)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFiltersState] = useState<LogFilters>({
    imei: '',
    path: '',
    method: '',
    statusCode: '',
  })

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listRequestLogs({
        imei: filters.imei || undefined,
        path: filters.path || undefined,
        method: filters.method || undefined,
        status_code: filters.statusCode || undefined,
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
      setError(err instanceof Error ? err.message : '加载请求日志失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, limit, navigate])

  useEffect(() => {
    void load()
  }, [load])

  const setFilters = useCallback((next: LogFilters) => {
    setFiltersState(next)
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
    filters,
    setFilters,
    setPage: setPageState,
    setLimit,
    refresh: load,
  }
}
