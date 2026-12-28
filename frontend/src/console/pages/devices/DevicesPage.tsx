import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Button,
  Empty,
  Flex,
  Grid,
  Space,
  Spin,
  Switch,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
  theme,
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
  getErpTraceSyncStatus,
  toggleErpTraceSync,
  triggerErpTraceSync,
} from '../../api/devices'
import type { DeviceListItem, ErpTraceSyncStatus } from '../../api/types'
import { DataTableShell } from '../../components/DataTableShell'
import { ErpStatusBadge } from '../../components/ErpStatusBadge'
import { useDevices } from '../../hooks/useDevices'
import { resolveDeviceDisplay } from '../../utils/deviceDisplay'
import { formatTime } from '../../utils/format'
import { DeviceFilterBar } from './DeviceFilterBar'

const { Text } = Typography

export function DevicesPage() {
  const navigate = useNavigate()
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isDesktop = Boolean(screens.lg)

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

  const loadSyncStatus = useCallback(async () => {
    try {
      const data = await getErpTraceSyncStatus()
      setSyncStatus(data)
    } catch {
      // 忽略状态探测失败，不阻塞设备列表渲染
    }
  }, [])

  useEffect(() => {
    void loadSyncStatus()
  }, [loadSyncStatus])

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
        flex: isDesktop ? 1 : undefined,
        minHeight: isDesktop ? 0 : undefined,
        overflow: isDesktop ? 'hidden' : undefined,
      }}
    >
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
        {(bodyHeight, isMobile) =>
          isMobile ? (
            <Spin spinning={loading}>
              {items.length === 0 ? (
                <div style={{ padding: '36px 16px' }}>
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无设备记录" />
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {items.map((dev, idx) => {
                    const display = resolveDeviceDisplay(dev)
                    return (
                      <div
                        key={dev.uuid}
                        role="button"
                        tabIndex={0}
                        onClick={() => navigate(`/console/devices/${dev.uuid}`)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            navigate(`/console/devices/${dev.uuid}`)
                          }
                        }}
                        style={{
                          padding: '12px 14px',
                          borderBottom:
                            idx < items.length - 1
                              ? `1px solid ${token.colorBorderSecondary}`
                              : undefined,
                          cursor: 'pointer',
                        }}
                      >
                        <Flex justify="space-between" align="flex-start" gap={8}>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <Text strong className="font-mono" style={{ fontSize: 14 }}>
                              {dev.imei || '无 IMEI'}
                            </Text>
                            <div>
                              <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
                                SN: {dev.serial_number || '-'}
                              </Text>
                            </div>
                          </div>

                          <Space size={6} align="center" style={{ flexShrink: 0 }}>
                            {dev.latest_grade && (
                              <Tag color="green" variant="filled" style={{ margin: 0 }}>
                                {dev.latest_grade}
                              </Tag>
                            )}
                            <RightOutlined style={{ fontSize: 12, color: token.colorTextTertiary }} />
                          </Space>
                        </Flex>

                        <div style={{ marginTop: 6 }}>
                          <Text style={{ fontSize: 13, fontWeight: 500 }}>
                            {display.marketingName}
                          </Text>
                          {(display.specSummary || display.productType) && (
                            <Text type="secondary" style={{ fontSize: 12, marginLeft: 6 }}>
                              {display.specSummary || display.productType}
                            </Text>
                          )}
                        </div>

                        <Flex
                          justify="space-between"
                          align="center"
                          wrap="wrap"
                          gap={8}
                          style={{ marginTop: 8 }}
                        >
                          <Space size={10} className="font-mono" style={{ fontSize: 12 }}>
                            <Text>
                              <FileDoneOutlined style={{ marginRight: 4 }} />
                              {dev.inspections_count}
                            </Text>
                            <Text type="secondary">
                              <PaperClipOutlined style={{ marginRight: 4 }} />
                              {dev.attachments_count}
                            </Text>
                            <ErpStatusBadge status={dev.erp_sync_status} />
                          </Space>
                          <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                            {formatTime(dev.created_at)}
                          </Text>
                        </Flex>
                      </div>
                    )
                  })}
                </div>
              )}
            </Spin>
          ) : (
            <Table<DeviceListItem>
              rowKey="uuid"
              size="small"
              columns={columns}
              dataSource={items}
              loading={loading}
              pagination={false}
              scroll={bodyHeight !== undefined ? { x: 924, y: bodyHeight } : { x: 924 }}
              locale={{ emptyText: '暂无设备记录' }}
              onRow={(record) => ({
                onClick: () => navigate(`/console/devices/${record.uuid}`),
                style: { cursor: 'pointer' },
              })}
            />
          )
        }
      </DataTableShell>
    </div>
  )
}
