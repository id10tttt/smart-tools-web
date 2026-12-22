import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConsoleApiError } from '../api/client'
import {
  getDeviceAttachments,
  getDeviceInspections,
  getDeviceProfile,
  getDeviceTimeline,
  getInspectionDetail,
} from '../api/devices'
import { retryErpSync } from '../api/operations'
import type {
  DeviceAttachment,
  DeviceInspectionSummary,
  DeviceListItem,
  InspectionDetail,
  TimelineEvent,
} from '../api/types'

export function useDeviceDetail(uuid?: string) {
  const navigate = useNavigate()
  const [device, setDevice] = useState<DeviceListItem | null>(null)
  const [timeline, setTimeline] = useState<TimelineEvent[]>([])
  const [inspections, setInspections] = useState<DeviceInspectionSummary[]>([])
  const [attachments, setAttachments] = useState<DeviceAttachment[]>([])
  const [selectedInspection, setSelectedInspection] = useState<InspectionDetail | null>(null)
  const [loadingInspection, setLoadingInspection] = useState(false)
  const [retryingSync, setRetryingSync] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const selectInspection = useCallback(
    async (inspUuid: string) => {
      setLoadingInspection(true)
      try {
        const detail = await getInspectionDetail(inspUuid)
        setSelectedInspection(detail)
      } catch (err) {
        if (err instanceof ConsoleApiError && err.status === 401) {
          navigate('/console/login', { replace: true })
          return
        }
        setError(err instanceof Error ? err.message : '加载质检报告详情失败')
      } finally {
        setLoadingInspection(false)
      }
    },
    [navigate]
  )

  const loadAll = useCallback(async () => {
    if (!uuid) return
    setLoading(true)
    setError(null)
    try {
      const [profileRes, timelineRes, inspRes, attRes] = await Promise.all([
        getDeviceProfile(uuid),
        getDeviceTimeline(uuid, null, 80, 1),
        getDeviceInspections(uuid, 80, 1),
        getDeviceAttachments(uuid, 80, 1),
      ])
      setDevice(profileRes)
      setTimeline(timelineRes.items)
      setInspections(inspRes.items)
      setAttachments(attRes.items)
      if (inspRes.items.length > 0) {
        await selectInspection(inspRes.items[0].uuid)
      } else {
        setSelectedInspection(null)
      }
    } catch (err) {
      if (err instanceof ConsoleApiError && err.status === 401) {
        navigate('/console/login', { replace: true })
        return
      }
      setError(err instanceof Error ? err.message : '加载设备详情失败')
    } finally {
      setLoading(false)
    }
  }, [uuid, navigate, selectInspection])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  const retrySync = useCallback(async () => {
    if (!selectedInspection) return
    setRetryingSync(true)
    try {
      await retryErpSync(selectedInspection.uuid)
      await selectInspection(selectedInspection.uuid)
    } catch (err) {
      setError(err instanceof Error ? err.message : '重试同步失败')
    } finally {
      setRetryingSync(false)
    }
  }, [selectedInspection, selectInspection])

  return {
    device,
    timeline,
    inspections,
    attachments,
    selectedInspection,
    loadingInspection,
    retryingSync,
    loading,
    error,
    refresh: loadAll,
    selectInspection,
    retrySync,
  }
}
