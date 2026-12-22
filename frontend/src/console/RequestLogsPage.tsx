import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons'
import { ConsoleApiError, listRequestLogs, type RequestLogItem } from './consoleApi'

const { Title, Text } = Typography

function formatTime(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('zh-CN', { hour12: false })
}

function StatusCodeBadge({ code }: { code: number }) {
  const color = code >= 500 ? 'error' : code >= 400 ? 'warning' : 'success'
  return (
    <Tag color={color} className="font-mono">
      {code}
    </Tag>
  )
}

export function RequestLogsPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<RequestLogItem[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [imeiInput, setImeiInput] = useState('')
  const [pathInput, setPathInput] = useState('')
  const [method, setMethod] = useState('')
  const [statusCode, setStatusCode] = useState('')
  const [filters, setFilters] = useState({ imei: '', path: '' })

  const load = useCallback(
    async (cursor: string | null = null, append = false) => {
      if (append) setLoadingMore(true)
      else setLoading(true)
      setError(null)
      try {
        const res = await listRequestLogs({
          imei: filters.imei || undefined,
          path: filters.path || undefined,
          method: method || undefined,
          status_code: statusCode || undefined,
          cursor,
          limit: 50,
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
    [filters, method, statusCode, navigate]
  )

  useEffect(() => {
    void load(null, false)
  }, [load])

  const handleSubmit = () => {
    setFilters({ imei: imeiInput.trim(), path: pathInput.trim() })
  }

  const columns: TableColumnsType<RequestLogItem> = [
    {
      title: '时间',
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
      title: '方法 / 路径',
      key: 'path',
      render: (_, log) => (
        <span className="font-mono" style={{ fontSize: 12 }}>
          <Tag color="blue" style={{ marginInlineEnd: 6 }}>
            {log.method}
          </Tag>
          <Text>{log.path}</Text>
          {log.query_string && <Text type="secondary">?{log.query_string}</Text>}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status_code',
      key: 'status_code',
      width: 80,
      render: (code: number) => <StatusCodeBadge code={code} />,
    },
    {
      title: '耗时',
      dataIndex: 'duration_ms',
      key: 'duration_ms',
      width: 100,
      render: (ms: number) => (
        <Text
          type={ms > 500 ? 'warning' : undefined}
          className="font-mono"
          style={{ fontSize: 12 }}
        >
          {ms.toFixed(1)} ms
        </Text>
      ),
    },
    {
      title: '来源',
      dataIndex: 'source',
      key: 'source',
      width: 120,
      render: (value?: string | null) => (
        <Text className="font-mono" style={{ fontSize: 12 }}>
          {value || '-'}
        </Text>
      ),
    },
    {
      title: 'IMEI',
      dataIndex: 'imei',
      key: 'imei',
      width: 160,
      render: (value?: string | null) => (
        <Text className="font-mono" style={{ fontSize: 12 }}>
          {value || '-'}
        </Text>
      ),
    },
    {
      title: '错误 / IP',
      key: 'error_ip',
      width: 160,
      render: (_, log) =>
        log.error_code ? (
          <Text type="danger" className="font-mono" style={{ fontSize: 12 }}>
            {log.error_code}
          </Text>
        ) : (
          <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
            {log.client_ip || '-'}
          </Text>
        ),
    },
  ]

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <Flex justify="space-between" align="center" wrap="wrap" gap={12}>
        <Title level={4} style={{ margin: 0 }}>
          请求日志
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
            placeholder="IMEI"
            value={imeiInput}
            onChange={(e) => setImeiInput(e.target.value)}
            onPressEnter={handleSubmit}
            style={{ flex: '1 1 180px', maxWidth: 260 }}
          />
          <Input
            allowClear
            placeholder="请求路径"
            value={pathInput}
            onChange={(e) => setPathInput(e.target.value)}
            onPressEnter={handleSubmit}
            style={{ flex: '1 1 180px', maxWidth: 280 }}
          />
          <Select
            aria-label="HTTP 方法"
            value={method}
            onChange={setMethod}
            style={{ width: 120 }}
            options={[
              { value: '', label: '全部方法' },
              { value: 'POST', label: 'POST' },
              { value: 'GET', label: 'GET' },
              { value: 'DELETE', label: 'DELETE' },
            ]}
          />
          <Select
            aria-label="HTTP 状态码"
            value={statusCode}
            onChange={setStatusCode}
            style={{ width: 130 }}
            options={[
              { value: '', label: '全部状态码' },
              { value: '200', label: '200' },
              { value: '201', label: '201' },
              { value: '400', label: '400' },
              { value: '401', label: '401' },
              { value: '409', label: '409' },
              { value: '413', label: '413' },
              { value: '422', label: '422' },
              { value: '500', label: '500' },
            ]}
          />
          <Button type="primary" onClick={handleSubmit}>
            筛选
          </Button>
        </Flex>
      </Card>

      {error && <Alert type="error" showIcon title={error} />}

      <Card styles={{ body: { padding: 0 } }}>
        <Table<RequestLogItem>
          rowKey="id"
          columns={columns}
          dataSource={items}
          loading={loading}
          pagination={false}
          size="small"
          scroll={{ x: 920 }}
          locale={{ emptyText: '暂无请求记录' }}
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
