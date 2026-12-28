import { useCallback, useEffect, useState } from 'react'
import {
  App as AntdApp,
  Button,
  Empty,
  Flex,
  Grid,
  Input,
  Popconfirm,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Tooltip,
  Typography,
  theme,
  type TableColumnsType,
} from 'antd'
import { PlusOutlined, ReloadOutlined, RollbackOutlined, SearchOutlined } from '@ant-design/icons'
import { isUnauthorizedError } from '../../api/client'
import {
  batchRevokeVppLicenses,
  listVppLicenses,
  type VppAppItem,
  type VppLicenseItem,
} from '../../api/vpp'
import { DataTableShell } from '../../components/DataTableShell'
import { formatTime } from '../../utils/format'
import { VppLicenseStateBadge } from './VppStatusBadge'

const { Text } = Typography

const STATE_OPTIONS = [
  { value: 'all', label: '全部' },
  { value: 'assigned', label: '已分配' },
  { value: 'revoked', label: '已回收' },
]

interface VppLicensesTabProps {
  apps: VppAppItem[]
  appsById: Record<number, VppAppItem>
  refreshSignal: number
  vppEnabled: boolean
  onOpenAssignModal: () => void
  onRefresh: () => void
  onMutated: () => void
}

export function VppLicensesTab({
  apps,
  appsById,
  refreshSignal,
  vppEnabled,
  onOpenAssignModal,
  onRefresh,
  onMutated,
}: VppLicensesTabProps) {
  const { message } = AntdApp.useApp()
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isCompact = !screens.md
  const [items, setItems] = useState<VppLicenseItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(50)
  const [stateFilter, setStateFilter] = useState('assigned')
  const [appFilter, setAppFilter] = useState<number | undefined>(undefined)
  const [serialInput, setSerialInput] = useState('')
  const [serialQuery, setSerialQuery] = useState('')
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [loading, setLoading] = useState(false)
  const [revoking, setRevoking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listVppLicenses({
        state: stateFilter === 'all' ? undefined : stateFilter,
        app_id: appFilter,
        serial_number: serialQuery || undefined,
        page,
        limit,
      })
      setItems(res.items)
      setTotal(res.total)
      setSelectedRowKeys([])
    } catch (err) {
      if (isUnauthorizedError(err)) return
      setError(err instanceof Error ? err.message : '加载设备许可失败')
    } finally {
      setLoading(false)
    }
  }, [stateFilter, appFilter, serialQuery, page, limit])

  useEffect(() => {
    void load()
  }, [load, refreshSignal])

  const submitRevokeForRows = async (rows: VppLicenseItem[]) => {
    if (!rows.length) return
    setRevoking(true)
    try {
      const byApp = new Map<number, string[]>()
      for (const row of rows) {
        const list = byApp.get(row.app_id) ?? []
        list.push(row.serial_number)
        byApp.set(row.app_id, list)
      }
      let submitted = 0
      for (const [appId, serials] of byApp.entries()) {
        const res = await batchRevokeVppLicenses(appId, serials)
        submitted += res.count
      }
      message.success(`已提交 ${submitted} 台设备的回收任务`)
      setSelectedRowKeys([])
      onMutated()
      await load()
    } catch (err) {
      if (isUnauthorizedError(err)) return
      message.error(err instanceof Error ? err.message : '提交回收失败')
    } finally {
      setRevoking(false)
    }
  }

  const selectedRows = items.filter((r) => selectedRowKeys.includes(r.id))
  const totalPages = Math.max(1, Math.ceil(total / limit))

  const columns: TableColumnsType<VppLicenseItem> = [
    {
      title: '设备序列号',
      dataIndex: 'serial_number',
      key: 'serial_number',
      width: 170,
      render: (sn: string) => (
        <Text copyable={{ text: sn }} className="font-mono" strong>
          {sn}
        </Text>
      ),
    },
    {
      title: 'IMEI',
      dataIndex: 'imei',
      key: 'imei',
      width: 165,
      render: (imei?: string | null) =>
        imei ? (
          <Text copyable={{ text: imei }} className="font-mono" style={{ fontSize: 12 }}>
            {imei}
          </Text>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: '应用',
      dataIndex: 'app_id',
      key: 'app_id',
      width: 160,
      ellipsis: true,
      render: (appId: number) => appsById[appId]?.name || `#${appId}`,
    },
    {
      title: '许可状态',
      dataIndex: 'state',
      key: 'state',
      width: 108,
      render: (st: VppLicenseItem['state']) => <VppLicenseStateBadge state={st} />,
    },
    {
      title: 'Apple 核实时间',
      dataIndex: 'verified_at',
      key: 'verified_at',
      width: 160,
      render: (val?: string | null) => (
        <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
          {formatTime(val)}
        </Text>
      ),
    },
    {
      title: '自动回收时间',
      dataIndex: 'expires_at',
      key: 'expires_at',
      width: 175,
      render: (val?: string | null, row?: VppLicenseItem) => {
        if (!val || row?.state !== 'assigned') return <Text type="secondary">-</Text>
        const ms = new Date(val).getTime() - Date.now()
        const hours = Math.ceil(ms / (60 * 60 * 1000))
        const soon = hours <= 24
        return (
          <Space size={6}>
            <Text type={soon ? 'warning' : 'secondary'} className="font-mono" style={{ fontSize: 12 }}>
              {formatTime(val)}
            </Text>
            {soon && (
              <Tag color="warning" variant="filled" style={{ margin: 0, fontSize: 11 }}>
                {hours <= 0 ? '待回收' : `${hours}h`}
              </Tag>
            )}
          </Space>
        )
      },
    },
    {
      title: '最近 Event ID',
      dataIndex: 'last_event_id',
      key: 'last_event_id',
      width: 160,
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
      title: '操作',
      key: 'actions',
      width: 88,
      align: 'right',
      render: (_, row) => {
        const canRevoke = row.state === 'assigned' && Boolean(appsById[row.app_id]?.revocable)
        return canRevoke ? (
          <Popconfirm
            title={`确认回收设备 ${row.serial_number} 的许可？`}
            description="仅释放许可配额，不会卸载设备上的 App"
            okText="确认回收"
            cancelText="取消"
            onConfirm={() => void submitRevokeForRows([row])}
          >
            <Button size="small" danger icon={<RollbackOutlined />} loading={revoking}>
              回收
            </Button>
          </Popconfirm>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>
            -
          </Text>
        )
      },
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
                aria-label="按许可状态筛选"
                value={stateFilter}
                onChange={(val) => {
                  setStateFilter(String(val))
                  setPage(1)
                }}
                options={STATE_OPTIONS.map((opt) => ({
                  value: opt.value,
                  label: opt.value === 'all' ? '全部状态' : opt.label,
                }))}
              />
              <Select
                allowClear
                placeholder="全部应用"
                value={appFilter}
                onChange={(val) => {
                  setAppFilter(val)
                  setPage(1)
                }}
                options={apps.map((a) => ({ value: a.id, label: a.name }))}
              />
            </div>
            <Flex justify="flex-end" align="center" gap={8}>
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
            </Flex>
          </Flex>
        ) : (
          <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
            <Space size={8} wrap align="center">
              <Select
                aria-label="按许可状态筛选"
                style={{ width: 124 }}
                value={stateFilter}
                onChange={(val) => {
                  setStateFilter(String(val))
                  setPage(1)
                }}
                options={STATE_OPTIONS.map((opt) => ({
                  value: opt.value,
                  label: opt.value === 'all' ? '全部状态' : opt.label,
                }))}
              />
              <Select
                allowClear
                placeholder="全部应用"
                style={{ width: 164 }}
                value={appFilter}
                onChange={(val) => {
                  setAppFilter(val)
                  setPage(1)
                }}
                options={apps.map((a) => ({ value: a.id, label: a.name }))}
              />
              <Input
                allowClear
                placeholder="按设备序列号筛选"
                prefix={<SearchOutlined />}
                style={{ width: 200 }}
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
              {selectedRows.length > 0 && (
                <Popconfirm
                  title={`确认批量回收选中的 ${selectedRows.length} 台设备许可？`}
                  okText="批量回收"
                  cancelText="取消"
                  onConfirm={() => void submitRevokeForRows(selectedRows)}
                >
                  <Button type="primary" danger icon={<RollbackOutlined />} loading={revoking}>
                    批量回收 ({selectedRows.length})
                  </Button>
                </Popconfirm>
              )}
            </Space>

            <Space size={8} align="center">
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
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无设备许可记录" />
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {items.map((row, idx) => {
                  const canRevoke =
                    row.state === 'assigned' && Boolean(appsById[row.app_id]?.revocable)
                  return (
                    <div
                      key={row.id}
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
                              {appsById[row.app_id]?.name || `#${row.app_id}`}
                              {row.imei ? ` · ${row.imei}` : ''}
                            </Text>
                          </div>
                        </div>
                        <VppLicenseStateBadge state={row.state} />
                      </Flex>

                      <Flex justify="space-between" align="center" gap={8} style={{ marginTop: 8 }}>
                        <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                          核实 {formatTime(row.verified_at)}
                        </Text>
                        {canRevoke && (
                          <Popconfirm
                            title={`确认回收设备 ${row.serial_number} 的许可？`}
                            description="仅释放许可配额，不会卸载设备上的 App"
                            okText="确认回收"
                            cancelText="取消"
                            onConfirm={() => void submitRevokeForRows([row])}
                          >
                            <Button size="small" danger icon={<RollbackOutlined />} loading={revoking}>
                              回收
                            </Button>
                          </Popconfirm>
                        )}
                      </Flex>
                    </div>
                  )
                })}
              </div>
            )}
          </Spin>
        ) : (
          <Table<VppLicenseItem>
            rowKey="id"
            size="small"
            rowSelection={{
              selectedRowKeys,
              onChange: setSelectedRowKeys,
              getCheckboxProps: (record) => ({
                disabled: record.state !== 'assigned' || !appsById[record.app_id]?.revocable,
              }),
            }}
            columns={columns}
            dataSource={items}
            loading={loading}
            pagination={false}
            scroll={bodyHeight !== undefined ? { x: 1080, y: bodyHeight } : { x: 1080 }}
            locale={{ emptyText: '暂无设备许可记录' }}
          />
        )
      }
    </DataTableShell>
  )
}
