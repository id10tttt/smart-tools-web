import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConsoleApiError } from '../api/client'
import { listRequestLogs } from '../api/operations'
import type { RequestLogItem } from '../api/types'

export interface LogFilters {
  imei: string
  path: string
  method: string
  statusCode: string
}

export function useRequestLogs() {
  const navigate = useNavigate()
  const [items, setItems] = useState<RequestLogItem[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<LogFilters>({
    imei: '',
    path: '',
    method: '',
    statusCode: '',
  })

  const load = useCallback(
    async (cursor: string | null = null, append = false) => {
      if (append) setLoadingMore(true)
      else setLoading(true)
      setError(null)
      try {
        const res = await listRequestLogs({
          imei: filters.imei || undefined,
          path: filters.path || undefined,
          method: filters.method || undefined,
          status_code: filters.statusCode || undefined,
          cursor,
          limit: 80,
          page: 1,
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
    [filters, navigate]
  )

  useEffect(() => {
    void load(null, false)
  }, [load])

  return {
    items,
    nextCursor,
    loading,
    loadingMore,
    error,
    filters,
    setFilters,
    refresh: () => load(null, false),
    loadMore: () => (nextCursor ? load(nextCursor, true) : Promise.resolve()),
  }
}
