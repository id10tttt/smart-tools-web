import { useCallback, useEffect, useState } from 'react'
import {
  App as AntdApp,
  Button,
  Flex,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  type TableColumnsType,
} from 'antd'
import { RollbackOutlined, SearchOutlined } from '@ant-design/icons'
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
  onMutated: () => void
}

export function VppLicensesTab({
  apps,
  appsById,
  refreshSignal,
  onMutated,
}: VppLicensesTabProps) {
  const { message } = AntdApp.useApp()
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
      message.success(`已提交 ${submitted} 台设备的批量回收任务，Worker 将合并调用 Apple 回收`)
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
            description="回收不会卸载手机上的 App，仅释放 Apple Business 许可配额。"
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
        <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
          <Space size={8} wrap align="center">
            <Select
              aria-label="按许可状态筛选"
              style={{ width: 128 }}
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
              style={{ width: 170 }}
              value={appFilter}
              onChange={(val) => {
                setAppFilter(val)
                setPage(1)
              }}
              options={apps.map((a) => ({ value: a.id, label: a.name }))}
            />
            {selectedRows.length > 0 && (
              <Popconfirm
                title={`确认批量回收选中的 ${selectedRows.length} 台设备许可？`}
                description="后台将按应用自动合并，单次请求最多 100 台提交给 Apple。"
                okText="批量回收"
                cancelText="取消"
                onConfirm={() => void submitRevokeForRows(selectedRows)}
              >
                <Button size="small" type="primary" danger icon={<RollbackOutlined />} loading={revoking}>
                  批量回收选中 ({selectedRows.length})
                </Button>
              </Popconfirm>
            )}
          </Space>
          <Input
            size="small"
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
        </Flex>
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
      {(bodyHeight) => (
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
          scroll={{ x: 1080, y: bodyHeight }}
          locale={{ emptyText: '暂无设备许可记录' }}
        />
      )}
    </DataTableShell>
  )
}
