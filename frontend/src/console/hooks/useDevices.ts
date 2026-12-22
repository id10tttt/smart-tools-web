import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConsoleApiError } from '../api/client'
import { listDevices } from '../api/devices'
import type { DeviceListItem } from '../api/types'

export function useDevices() {
  const navigate = useNavigate()
  const [items, setItems] = useState<DeviceListItem[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [query, setQuery] = useState('')
  const [erpStatus, setErpStatus] = useState('')

  const load = useCallback(
    async (cursor: string | null = null, append = false) => {
      if (append) setLoadingMore(true)
      else setLoading(true)
      setError(null)
      try {
        const res = await listDevices({
          q: query || undefined,
          erp_status: erpStatus || undefined,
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
        setError(err instanceof Error ? err.message : '加载设备列表失败')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [query, erpStatus, navigate]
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
    query,
    setQuery,
    erpStatus,
    setErpStatus,
    refresh: () => load(null, false),
    loadMore: () => (nextCursor ? load(nextCursor, true) : Promise.resolve()),
  }
}
