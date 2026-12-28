import { useCallback, useEffect, useState } from 'react'
import {
  App as AntdApp,
  Button,
  Empty,
  Flex,
  Grid,
  Input,
  Select,
  Space,
  Spin,
  Switch,
  Table,
  Tooltip,
  Typography,
  theme,
  type TableColumnsType,
} from 'antd'
import { PlusOutlined, ReloadOutlined, SearchOutlined, SyncOutlined } from '@ant-design/icons'
import { isUnauthorizedError } from '../../api/client'
import {
  listVppTasks,
  retryVppTask,
  type VppAppItem,
  type VppTaskItem,
} from '../../api/vpp'
import { DataTableShell } from '../../components/DataTableShell'
import { formatTime } from '../../utils/format'
import { VppOperationBadge, VppTaskStatusBadge } from './VppStatusBadge'

const { Text } = Typography

const STATUS_OPTIONS = [
  { value: 'all', label: '全部' },
  { value: 'submitted', label: '等待 Apple' },
  { value: 'verifying', label: '核实中' },
  { value: 'ready', label: '许可就绪' },
  { value: 'installed', label: '已安装' },
  { value: 'revoked', label: '已回收' },
  { value: 'failed', label: '失败' },
]

interface VppTasksTabProps {
  appsById: Record<number, VppAppItem>
  refreshSignal: number
  vppEnabled: boolean
  autoRefresh: boolean
  onAutoRefreshChange: (next: boolean) => void
  onOpenAssignModal: () => void
  onRefresh: () => void
  onMutated: () => void
}

export function VppTasksTab({
  appsById,
  refreshSignal,
  vppEnabled,
  autoRefresh,
  onAutoRefreshChange,
  onOpenAssignModal,
  onRefresh,
  onMutated,
}: VppTasksTabProps) {
  const { message } = AntdApp.useApp()
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isCompact = !screens.md
  const [items, setItems] = useState<VppTaskItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(50)
  const [statusFilter, setStatusFilter] = useState('all')
  const [opFilter, setOpFilter] = useState<string | undefined>(undefined)
  const [serialInput, setSerialInput] = useState('')
  const [serialQuery, setSerialQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [retryingId, setRetryingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listVppTasks({
        status: statusFilter === 'all' ? undefined : statusFilter,
        operation: opFilter,
        serial_number: serialQuery || undefined,
        page,
        limit,
      })
      setItems(res.items)
      setTotal(res.total)
    } catch (err) {
      if (isUnauthorizedError(err)) return
      setError(err instanceof Error ? err.message : '加载任务列表失败')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, opFilter, serialQuery, page, limit])

  useEffect(() => {
    void load()
  }, [load, refreshSignal])

  const handleRetry = async (taskId: string) => {
    setRetryingId(taskId)
    try {
      await retryVppTask(taskId)
      message.success('已重新提交')
      onMutated()
      await load()
    } catch (err) {
      if (isUnauthorizedError(err)) return
      message.error(err instanceof Error ? err.message : '重试失败')
    } finally {
      setRetryingId(null)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit))

  const columns: TableColumnsType<VppTaskItem> = [
    {
      title: '设备序列号 / IMEI',
      key: 'device',
      width: 190,
      render: (_, row) => (
        <div>
          <Text copyable={{ text: row.serial_number }} className="font-mono" strong>
            {row.serial_number}
          </Text>
          {row.imei && (
            <div>
              <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
                {row.imei}
              </Text>
            </div>
          )}
        </div>
      ),
    },
    {
      title: '应用',
      key: 'app',
      width: 150,
      ellipsis: true,
      render: (_, row) => {
        const app = appsById[row.app_id]
        return (
          <div>
            <Text>{app?.name || `#${row.app_id}`}</Text>
            {row.station_id && (
              <div>
                <Text type="secondary" style={{ fontSize: 11 }}>
                  {row.station_id}
                </Text>
              </div>
            )}
          </div>
        )
      },
    },
    {
      title: '操作',
      dataIndex: 'operation',
      key: 'operation',
      width: 82,
      render: (op: VppTaskItem['operation']) => <VppOperationBadge operation={op} />,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 116,
      render: (status: VppTaskItem['status']) => <VppTaskStatusBadge status={status} />,
    },
    {
      title: 'Apple Event ID',
      dataIndex: 'apple_event_id',
      key: 'apple_event_id',
      width: 170,
      ellipsis: true,
      render: (ev?: string | null) =>
        ev ? (
          <Tooltip title={ev}>
            <Text copyable={{ text: ev }} className="font-mono" style={{ fontSize: 12 }}>
              {ev.slice(0, 14)}…
            </Text>
          </Tooltip>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: '包版本 / 安装回报',
      key: 'pkg',
      width: 150,
      render: (_, row) => (
        <div className="font-mono" style={{ fontSize: 12 }}>
          <div>{row.package?.version ? `v${row.package.version}` : '-'}</div>
          {row.installed_version && (
            <Text type="success" style={{ fontSize: 11 }}>
              已装 v{row.installed_version}
            </Text>
          )}
          {row.install_error && (
            <Tooltip title={row.install_error}>
              <Text type="warning" ellipsis style={{ fontSize: 11, maxWidth: 130 }}>
                {row.install_error}
              </Text>
            </Tooltip>
          )}
        </div>
      ),
    },
    {
      title: '错误信息',
      key: 'error',
      ellipsis: true,
      render: (_, row) =>
        row.error_message ? (
          <Tooltip title={`${row.error_code ? `[${row.error_code}] ` : ''}${row.error_message}`}>
            <Text type="danger" className="font-mono" style={{ fontSize: 12 }}>
              {row.error_code ? `[${row.error_code}] ` : ''}
              {row.error_message}
            </Text>
          </Tooltip>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: '更新时间',
      key: 'time',
      width: 154,
      render: (_, row) => (
        <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
          {formatTime(row.completed_at || row.updated_at || row.created_at)}
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 84,
      align: 'right',
      render: (_, row) =>
        row.status === 'failed' ? (
          <Button
            size="small"
            icon={<SyncOutlined spin={retryingId === row.task_id} />}
            loading={retryingId === row.task_id}
            onClick={() => void handleRetry(row.task_id)}
          >
            重试
          </Button>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>
            -
          </Text>
        ),
    },
  ]

  return (
    <DataTableShell
      error={error}
      toolbar={
        isCompact ? (
          <Flex vertical gap={8}>
            <Input
              allowClear
              placeholder="按设备序列号筛选"
              prefix={<SearchOutlined />}
              value={serialInput}
              onChange={(e) => {
                const v = e.target.value
                setSerialInput(v)
                if (!v) {
                  setSerialQuery('')
                  setPage(1)
                }
              }}
              onPressEnter={() => {
                setSerialQuery(serialInput.trim().toUpperCase())
                setPage(1)
              }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <Select
                aria-label="按任务状态筛选"
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(String(val))
                  setPage(1)
                }}
                options={STATUS_OPTIONS.map((opt) => ({
                  value: opt.value,
                  label: opt.value === 'all' ? '全部状态' : opt.label,
                }))}
              />
              <Select
                allowClear
                aria-label="按操作类型筛选"
                placeholder="全部操作"
                value={opFilter}
                onChange={(val) => {
                  setOpFilter(val)
                  setPage(1)
                }}
                options={[
                  { value: 'assign', label: '分配许可' },
                  { value: 'revoke', label: '回收许可' },
                ]}
              />
            </div>
            <Flex justify="space-between" align="center" gap={8}>
              <Space size={6} align="center">
                <Text type="secondary" style={{ fontSize: 12 }}>
                  自动刷新
                </Text>
                <Switch
                  size="small"
                  checked={autoRefresh}
                  onChange={onAutoRefreshChange}
                  aria-label="开启或暂停 5 秒自动刷新"
                />
              </Space>
              <Space size={8}>
                <Button
                  type="primary"
                  size="small"
                  icon={<PlusOutlined />}
                  disabled={!vppEnabled}
                  onClick={onOpenAssignModal}
                >
                  手动分配
                </Button>
                <Button
                  size="small"
                  icon={<ReloadOutlined />}
                  aria-label="刷新"
                  loading={loading}
                  onClick={onRefresh}
                />
              </Space>
            </Flex>
          </Flex>
        ) : (
          <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
            <Space size={8} wrap align="center">
              <Select
                aria-label="按任务状态筛选"
                style={{ width: 128 }}
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(String(val))
                  setPage(1)
                }}
                options={STATUS_OPTIONS.map((opt) => ({
                  value: opt.value,
                  label: opt.value === 'all' ? '全部状态' : opt.label,
                }))}
              />
              <Select
                allowClear
                aria-label="按操作类型筛选"
                placeholder="全部操作"
                style={{ width: 116 }}
                value={opFilter}
                onChange={(val) => {
                  setOpFilter(val)
                  setPage(1)
                }}
                options={[
                  { value: 'assign', label: '分配许可' },
                  { value: 'revoke', label: '回收许可' },
                ]}
              />
              <Input
                allowClear
                placeholder="按设备序列号筛选"
                prefix={<SearchOutlined />}
                style={{ width: 210 }}
                value={serialInput}
                onChange={(e) => {
                  const v = e.target.value
                  setSerialInput(v)
                  if (!v) {
                    setSerialQuery('')
                    setPage(1)
                  }
                }}
                onPressEnter={() => {
                  setSerialQuery(serialInput.trim().toUpperCase())
                  setPage(1)
                }}
              />
            </Space>

            <Space size={10} align="center">
              <Tooltip title="每 5 秒自动刷新任务状态">
                <Space size={6} align="center">
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    自动刷新
                  </Text>
                  <Switch
                    size="small"
                    checked={autoRefresh}
                    onChange={onAutoRefreshChange}
                    aria-label="开启或暂停 5 秒自动刷新"
                  />
                </Space>
              </Tooltip>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                disabled={!vppEnabled}
                onClick={onOpenAssignModal}
              >
                手动分配
              </Button>
              <Tooltip title="立即刷新">
                <Button
                  icon={<ReloadOutlined />}
                  aria-label="立即刷新"
                  loading={loading}
                  onClick={onRefresh}
                />
              </Tooltip>
            </Space>
          </Flex>
        )
      }
      pagination={{
        page,
        limit,
        total,
        totalPages,
        loading,
        onPageChange: setPage,
        onLimitChange: (nextLimit) => {
          setLimit(nextLimit)
          setPage(1)
        },
      }}
    >
      {(bodyHeight, isMobile) =>
        isMobile ? (
          <Spin spinning={loading}>
            {items.length === 0 ? (
              <div style={{ padding: '36px 16px' }}>
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无 VPP 异步任务" />
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {items.map((row, idx) => {
                  const app = appsById[row.app_id]
                  return (
                    <div
                      key={row.task_id}
                      style={{
                        padding: '12px 14px',
                        borderBottom:
                          idx < items.length - 1
                            ? `1px solid ${token.colorBorderSecondary}`
                            : undefined,
                      }}
                    >
                      <Flex justify="space-between" align="flex-start" gap={8}>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <Text copyable={{ text: row.serial_number }} className="font-mono" strong>
                            {row.serial_number}
                          </Text>
                          <div>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {app?.name || `#${row.app_id}`}
                              {row.imei ? ` · ${row.imei}` : ''}
                            </Text>
                          </div>
                        </div>
                        <Space size={6} style={{ flexShrink: 0 }}>
                          <VppOperationBadge operation={row.operation} />
                          <VppTaskStatusBadge status={row.status} />
                        </Space>
                      </Flex>

                      {row.error_message && (
                        <div style={{ marginTop: 6 }}>
                          <Text type="danger" className="font-mono" style={{ fontSize: 12, wordBreak: 'break-word' }}>
                            {row.error_code ? `[${row.error_code}] ` : ''}
                            {row.error_message}
                          </Text>
                        </div>
                      )}

                      <Flex justify="space-between" align="center" gap={8} style={{ marginTop: 8 }}>
                        <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                          {formatTime(row.completed_at || row.updated_at || row.created_at)}
                        </Text>
                        {row.status === 'failed' && (
                          <Button
                            size="small"
                            icon={<SyncOutlined spin={retryingId === row.task_id} />}
                            loading={retryingId === row.task_id}
                            onClick={() => void handleRetry(row.task_id)}
                          >
                            重试
                          </Button>
                        )}
                      </Flex>
                    </div>
                  )
                })}
              </div>
            )}
          </Spin>
        ) : (
          <Table<VppTaskItem>
            rowKey="task_id"
            size="small"
            columns={columns}
            dataSource={items}
            loading={loading}
            pagination={false}
            scroll={bodyHeight !== undefined ? { x: 1120, y: bodyHeight } : { x: 1120 }}
            locale={{ emptyText: '暂无 VPP 异步任务' }}
          />
        )
      }
    </DataTableShell>
  )
}
