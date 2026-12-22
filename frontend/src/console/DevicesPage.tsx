import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Alert,
  Button,
  Card,
  Flex,
  Input,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  type TableColumnsType,
} from 'antd'
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  PaperClipOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { ConsoleApiError, listDevices, type DeviceListItem } from './consoleApi'

const { Title, Text } = Typography

function formatTime(iso?: string | null): string {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('zh-CN', { hour12: false })
}

export function ErpStatusBadge({ status }: { status?: string | null }) {
  if (!status) {
    return <Tag>未上报</Tag>
  }
  if (status === 'synced') {
    return (
      <Tag color="success" icon={<CheckCircleOutlined />}>
        已同步
      </Tag>
    )
  }
  if (status === 'failed') {
    return (
      <Tag color="error" icon={<CloseCircleOutlined />}>
        同步失败
      </Tag>
    )
  }
  return (
    <Tag color="warning" icon={<ClockCircleOutlined />}>
      {status === 'running' ? '同步中' : '待同步'}
    </Tag>
  )
}

export function DevicesPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<DeviceListItem[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [searchInput, setSearchInput] = useState('')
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
          limit: 30,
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

  const handleSearch = () => {
    setQuery(searchInput.trim())
  }

  const columns: TableColumnsType<DeviceListItem> = [
    {
      title: 'IMEI / 序列号',
      key: 'imei',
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
      title: '机型与规格',
      key: 'model',
      render: (_, dev) => (
        <div>
          <Text>{dev.marketing_name || dev.product_type || '未映射机型'}</Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {[dev.color, dev.storage_label, dev.sku].filter(Boolean).join(' · ') || '-'}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: '最新评级',
      dataIndex: 'latest_grade',
      key: 'latest_grade',
      width: 100,
      render: (grade?: string | null) =>
        grade ? <Tag color="green">{grade}</Tag> : <Text type="secondary">-</Text>,
    },
    {
      title: '质检 / 附件',
      key: 'counts',
      width: 140,
      render: (_, dev) => (
        <Space size={6} className="font-mono">
          <span>{dev.inspections_count}</span>
          <Text type="secondary">/</Text>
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
      width: 120,
      render: (status?: string | null) => <ErpStatusBadge status={status} />,
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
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
          详情
        </Link>
      ),
    },
  ]

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <Flex justify="space-between" align="center" wrap="wrap" gap={12}>
        <Title level={4} style={{ margin: 0 }}>
          设备与 IMEI
        </Title>
        <Button icon={<ReloadOutlined />} loading={loading} onClick={() => void load(null, false)}>
          刷新
        </Button>
      </Flex>

      <Card size="small">
        <Flex gap={12} wrap="wrap" align="center">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索 IMEI / SN / 机型 / SKU"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onPressEnter={handleSearch}
            style={{ flex: '1 1 240px', maxWidth: 420 }}
          />
          <Select
            aria-label="ERP 同步状态"
            value={erpStatus}
            onChange={setErpStatus}
            style={{ width: 160 }}
            options={[
              { value: '', label: '全部同步状态' },
              { value: 'synced', label: '已同步' },
              { value: 'pending', label: '待同步' },
              { value: 'failed', label: '同步失败' },
            ]}
          />
          <Button type="primary" onClick={handleSearch}>
            查询
          </Button>
        </Flex>
      </Card>

      {error && <Alert type="error" showIcon title={error} />}

      <Card styles={{ body: { padding: 0 } }}>
        <Table<DeviceListItem>
          rowKey="uuid"
          columns={columns}
          dataSource={items}
          loading={loading}
          pagination={false}
          scroll={{ x: 860 }}
          locale={{ emptyText: '暂无设备记录' }}
          onRow={(record) => ({
            onClick: () => navigate(`/console/devices/${record.uuid}`),
            style: { cursor: 'pointer' },
          })}
        />
        {nextCursor && (
          <Flex justify="center" style={{ padding: 16 }}>
            <Button loading={loadingMore} onClick={() => void load(nextCursor, true)}>
              加载更多
            </Button>
          </Flex>
        )}
      </Card>
    </Space>
  )
}
