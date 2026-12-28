import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Button,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
  type TableColumnsType,
} from 'antd'
import {
  CloudSyncOutlined,
  FileDoneOutlined,
  PaperClipOutlined,
  ReloadOutlined,
  RightOutlined,
} from '@ant-design/icons'
import { isUnauthorizedError } from '../../api/client'
import {
  getDeviceStats,
  getErpTraceSyncStatus,
  toggleErpTraceSync,
  triggerErpTraceSync,
} from '../../api/devices'
import type { DeviceDailyStats, DeviceListItem, ErpTraceSyncStatus } from '../../api/types'
import { DataTableShell } from '../../components/DataTableShell'
import { ErpStatusBadge } from '../../components/ErpStatusBadge'
import { useDevices } from '../../hooks/useDevices'
import { resolveDeviceDisplay } from '../../utils/deviceDisplay'
import { formatTime } from '../../utils/format'
import { DeviceFilterBar } from './DeviceFilterBar'
import { DeviceStatsStrip } from './DeviceStatsStrip'

const { Text } = Typography

export function DevicesPage() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<DeviceDailyStats | null>(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [syncStatus, setSyncStatus] = useState<ErpTraceSyncStatus | null>(null)
  const [togglingSync, setTogglingSync] = useState(false)
  const [triggeringSync, setTriggeringSync] = useState(false)
  const {
    items,
    page,
    limit,
    total,
    totalPages,
    loading,
    error,
    erpStatus,
    reportFilter,
    setQuery,
    setErpStatus,
    setReportFilter,
    setPage,
    setLimit,
    refresh,
  } = useDevices()

  const loadStats = useCallback(async () => {
    setStatsLoading(true)
    try {
      const data = await getDeviceStats()
      setStats(data)
    } catch {
      // 忽略统计加载失败，不阻塞设备列表渲染
    } finally {
      setStatsLoading(false)
    }
  }, [])

  const loadSyncStatus = useCallback(async () => {
    try {
      const data = await getErpTraceSyncStatus()
      setSyncStatus(data)
    } catch {
      // 忽略状态探测失败，不阻塞设备列表渲染
    }
  }, [])

  useEffect(() => {
    void loadStats()
    void loadSyncStatus()
  }, [loadStats, loadSyncStatus])

  const handleToggleSync = async (checked: boolean) => {
    setTogglingSync(true)
    try {
      const data = await toggleErpTraceSync(checked)
      setSyncStatus(data)
      message.success(checked ? '已开启 ERP 追溯自动同步' : '已暂停 ERP 追溯自动同步')
    } catch (err) {
      if (isUnauthorizedError(err)) return
      message.error(err instanceof Error ? err.message : '切换同步开关失败')
    } finally {
      setTogglingSync(false)
    }
  }

  const handleTriggerSync = async () => {
    setTriggeringSync(true)
    try {
      const data = await triggerErpTraceSync()
      setSyncStatus(data)
      message.success('已触发 ERP 追溯同步任务')
    } catch (err) {
      if (isUnauthorizedError(err)) return
      message.error(err instanceof Error ? err.message : '触发同步失败')
    } finally {
      setTriggeringSync(false)
    }
  }

  const syncTooltip = (() => {
    if (!syncStatus) return 'ERP 追溯同步'
    if (!syncStatus.configured) return 'ERP 凭据未配置'
    if (syncStatus.running) return 'ERP 追溯正在同步中...'
    const last = syncStatus.last_run
    if (!last) return syncStatus.enabled ? '自动同步已开启，等待下次同步' : '自动同步未开启'
    if (last.error) return `上次同步异常: ${last.error}`
    const when = last.finished_at ? formatTime(last.finished_at) : '-'
    return `上次同步 ${when}（新增设备 ${last.devices_created ?? 0}，新增追溯 ${last.traces_created ?? 0}）`
  })()

  const columns: TableColumnsType<DeviceListItem> = [
    {
      title: '序号',
      key: 'row_no',
      width: 64,
      align: 'center',
      render: (_, __, index) => (
        <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
          {(page - 1) * limit + index + 1}
        </Text>
      ),
    },
    {
      title: 'IMEI / 序列号',
      key: 'imei',
      width: 220,
      render: (_, dev) => (
        <div>
          <Text strong className="font-mono">
            {dev.imei || '无 IMEI'}
          </Text>
          <div>
            <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
              SN: {dev.serial_number || '-'}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: '机型 / SKU',
      key: 'model',
      render: (_, dev) => {
        const display = resolveDeviceDisplay(dev)
        return (
          <div>
            <Text strong>{display.marketingName}</Text>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {display.specSummary || display.productType || '-'}
              </Text>
            </div>
          </div>
        )
      },
    },
    {
      title: '最新评级',
      dataIndex: 'latest_grade',
      key: 'latest_grade',
      width: 96,
      render: (grade?: string | null) =>
        grade ? (
          <Tag color="green" variant="filled">
            {grade}
          </Tag>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: '质检 / 附件',
      key: 'counts',
      width: 124,
      render: (_, dev) => (
        <Space size={10} className="font-mono">
          <Text>
            <FileDoneOutlined style={{ marginRight: 4 }} />
            {dev.inspections_count}
          </Text>
          <Text type="secondary">
            <PaperClipOutlined style={{ marginRight: 4 }} />
            {dev.attachments_count}
          </Text>
        </Space>
      ),
    },
    {
      title: 'ERP 同步',
      dataIndex: 'erp_sync_status',
      key: 'erp_sync_status',
      width: 116,
      render: (status?: string | null) => <ErpStatusBadge status={status} />,
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 170,
      render: (value: string) => (
        <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
          {formatTime(value)}
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 80,
      align: 'right',
      render: (_, dev) => (
        <Link to={`/console/devices/${dev.uuid}`} onClick={(e) => e.stopPropagation()}>
          详情 <RightOutlined style={{ fontSize: 11 }} />
        </Link>
      ),
    },
  ]

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        flex: 1,
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      <DeviceStatsStrip stats={stats} loading={statsLoading} />

      <DataTableShell
        error={error}
        toolbar={
          <DeviceFilterBar
            erpStatus={erpStatus}
            reportFilter={reportFilter}
            onSearch={setQuery}
            onErpStatusChange={setErpStatus}
            onReportFilterChange={setReportFilter}
            extra={
              <Space size={8} wrap>
                <Tooltip title={syncTooltip}>
                  <Space size={6}>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      ERP同步
                    </Text>
                    <Switch
                      size="small"
                      checked={Boolean(syncStatus?.enabled)}
                      loading={togglingSync}
                      disabled={!syncStatus?.configured}
                      onChange={(checked) => void handleToggleSync(checked)}
                    />
                  </Space>
                </Tooltip>
                <Tooltip title={syncTooltip}>
                  <Button
                    type="primary"
                    size="small"
                    icon={<CloudSyncOutlined />}
                    loading={triggeringSync || Boolean(syncStatus?.running)}
                    disabled={!syncStatus?.configured}
                    onClick={() => void handleTriggerSync()}
                  >
                    同步追溯
                  </Button>
                </Tooltip>
                <Tooltip title="刷新">
                  <Button
                    icon={<ReloadOutlined />}
                    aria-label="刷新"
                    loading={loading}
                    onClick={() => {
                      void refresh()
                      void loadStats()
                      void loadSyncStatus()
                    }}
                  />
                </Tooltip>
              </Space>
            }
          />
        }
        pagination={{
          page,
          limit,
          total,
          totalPages,
          loading,
          onPageChange: setPage,
          onLimitChange: setLimit,
        }}
      >
        {(bodyHeight) => (
          <Table<DeviceListItem>
            rowKey="uuid"
            size="small"
            columns={columns}
            dataSource={items}
            loading={loading}
            pagination={false}
            scroll={{ x: 924, y: bodyHeight }}
            locale={{ emptyText: '暂无设备记录' }}
            onRow={(record) => ({
              onClick: () => navigate(`/console/devices/${record.uuid}`),
              style: { cursor: 'pointer' },
            })}
          />
        )}
      </DataTableShell>
    </div>
  )
}
