import {
  Alert,
  Button,
  Card,
  Space,
  Table,
  Tag,
  Typography,
  type TableColumnsType,
} from 'antd'
import { ApiOutlined, ReloadOutlined } from '@ant-design/icons'
import type { RequestLogItem } from '../../api/types'
import { PageHeader } from '../../components/PageHeader'
import { StatusCodeBadge } from '../../components/StatusCodeBadge'
import { TablePaginationBar } from '../../components/TablePaginationBar'
import { useRequestLogs } from '../../hooks/useRequestLogs'
import { formatTime } from '../../utils/format'
import { RequestLogFilterBar } from './RequestLogFilterBar'

const { Text } = Typography

const LOG_COLUMNS: TableColumnsType<RequestLogItem> = [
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
        <Tag color="blue" variant="filled" style={{ marginInlineEnd: 6 }}>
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

export function RequestLogsPage() {
  const {
    items,
    page,
    limit,
    total,
    totalPages,
    loading,
    error,
    filters,
    setFilters,
    setPage,
    setLimit,
    refresh,
  } = useRequestLogs()

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        icon={<ApiOutlined />}
        title="请求日志"
        extra={
          <Button icon={<ReloadOutlined />} loading={loading} onClick={() => void refresh()}>
            刷新
          </Button>
        }
      />

      <RequestLogFilterBar filters={filters} onApply={setFilters} />

      {error && <Alert type="error" showIcon title={error} />}

      <Card styles={{ body: { padding: 0 } }}>
        <Table<RequestLogItem>
          rowKey="id"
          columns={LOG_COLUMNS}
          dataSource={items}
          loading={loading}
          pagination={false}
          size="small"
          scroll={{ x: 920 }}
          locale={{ emptyText: '暂无请求记录' }}
        />
        <TablePaginationBar
          page={page}
          limit={limit}
          total={total}
          totalPages={totalPages}
          loading={loading}
          onPageChange={setPage}
          onLimitChange={setLimit}
        />
      </Card>
    </Space>
  )
}
