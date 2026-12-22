import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Alert,
  Button,
  Card,
  Col,
  Flex,
  Row,
  Segmented,
  Space,
  Statistic,
  Table,
  Typography,
  theme,
  type TableColumnsType,
} from 'antd'
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
  SyncOutlined,
} from '@ant-design/icons'
import { ConsoleApiError, listErpSync, retryErpSync, type ErpSyncItem, type ErpSyncOverview } from './consoleApi'
import { ErpStatusBadge } from './DevicesPage'

const { Title, Text } = Typography

function formatTime(iso?: string | null): string {
  if (!iso) return '-'
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('zh-CN', { hour12: false })
}

export function ErpSyncPage() {
  const navigate = useNavigate()
  const { token } = theme.useToken()
  const [data, setData] = useState<ErpSyncOverview | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [retryingId, setRetryingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listErpSync(statusFilter, 100)
      setData(res)
    } catch (err) {
      if (err instanceof ConsoleApiError && err.status === 401) {
        navigate('/console/login', { replace: true })
        return
      }
      setError(err instanceof Error ? err.message : '加载同步状态失败')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, navigate])

  useEffect(() => {
    void load()
  }, [load])

  const handleRetry = async (inspectionId: string) => {
    setRetryingId(inspectionId)
    setError(null)
    try {
      await retryErpSync(inspectionId)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : '重试失败')
    } finally {
      setRetryingId(null)
    }
  }

  const countBy = (st: string) => data?.summary.find((s) => s.status === st)?.count ?? 0

  const columns: TableColumnsType<ErpSyncItem> = [
    {
      title: 'IMEI / 序列号',
      key: 'imei',
      render: (_, item) => (
        <div>
          <Link to={`/console/devices/${item.device_id}`} className="font-mono">
            {item.imei || item.serial_number || item.device_id.slice(0, 8)}
          </Link>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {item.marketing_name || item.serial_number || '-'}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: '评级',
      dataIndex: 'grade',
      key: 'grade',
      width: 90,
      render: (grade?: string | null) => <Text className="font-mono">{grade || '-'}</Text>,
    },
    {
      title: '同步状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => <ErpStatusBadge status={status} />,
    },
    {
      title: '重试 / HTTP',
      key: 'retry',
      width: 130,
      render: (_, item) => (
        <Text className="font-mono" style={{ fontSize: 12 }}>
          第 {item.retry_count} 次 / {item.http_status ?? '-'}
        </Text>
      ),
    },
    {
      title: '错误信息',
      dataIndex: 'last_error',
      key: 'last_error',
      ellipsis: true,
      render: (err?: string | null) =>
        err ? (
          <Text type="danger" className="font-mono" style={{ fontSize: 12 }}>
            {err}
          </Text>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: '时间',
      key: 'time',
      width: 170,
      render: (_, item) => (
        <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
          {formatTime(item.synced_at || item.created_at)}
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 110,
      align: 'right',
      render: (_, item) =>
        item.status !== 'synced' ? (
          <Button
            size="small"
            icon={<SyncOutlined spin={retryingId === item.inspection_id} />}
            loading={retryingId === item.inspection_id}
            onClick={() => void handleRetry(item.inspection_id)}
          >
            重试
          </Button>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>
            已完成
          </Text>
        ),
    },
  ]

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <Flex justify="space-between" align="center" wrap="wrap" gap={12}>
        <Title level={4} style={{ margin: 0 }}>
          ERP 同步
        </Title>
        <Button icon={<ReloadOutlined />} loading={loading} onClick={() => void load()}>
          刷新
        </Button>
      </Flex>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card size="small">
            <Statistic
              title="已同步"
              value={countBy('synced')}
              prefix={<CheckCircleOutlined />}
              styles={{ content: { color: token.colorSuccess } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small">
            <Statistic
              title="待同步"
              value={countBy('pending') + countBy('running')}
              prefix={<ClockCircleOutlined />}
              styles={{ content: { color: token.colorWarning } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small">
            <Statistic
              title="同步失败"
              value={countBy('failed')}
              prefix={<CloseCircleOutlined />}
              styles={{ content: { color: token.colorError } }}
            />
          </Card>
        </Col>
      </Row>

      <Segmented
        value={statusFilter}
        onChange={(value) => setStatusFilter(String(value))}
        options={[
          { value: 'all', label: '全部' },
          { value: 'failed', label: '失败' },
          { value: 'pending', label: '待同步' },
          { value: 'synced', label: '已同步' },
        ]}
      />

      {error && <Alert type="error" showIcon title={error} />}

      <Card styles={{ body: { padding: 0 } }}>
        <Table<ErpSyncItem>
          rowKey="inspection_id"
          columns={columns}
          dataSource={data?.items ?? []}
          loading={loading}
          pagination={false}
          scroll={{ x: 860 }}
          locale={{ emptyText: '暂无同步记录' }}
        />
      </Card>
    </Space>
  )
}
