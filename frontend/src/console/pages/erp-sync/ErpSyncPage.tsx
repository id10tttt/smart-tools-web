import { Link } from 'react-router-dom'
import {
  Button,
  Flex,
  Segmented,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  type TableColumnsType,
} from 'antd'
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
  SyncOutlined,
} from '@ant-design/icons'
import type { ErpSyncItem } from '../../api/types'
import { DataTableShell } from '../../components/DataTableShell'
import { ErpStatusBadge } from '../../components/ErpStatusBadge'
import { useErpSync } from '../../hooks/useErpSync'
import { formatTime } from '../../utils/format'

const { Text } = Typography

const FILTER_OPTIONS = [
  { value: 'all', label: '全部' },
  { value: 'failed', label: '失败' },
  { value: 'pending', label: '待同步' },
  { value: 'synced', label: '已同步' },
]

export function ErpSyncPage() {
  const {
    data,
    page,
    limit,
    total,
    totalPages,
    statusFilter,
    setStatusFilter,
    setPage,
    setLimit,
    loading,
    retryingId,
    error,
    refresh,
    retry,
  } = useErpSync()

  const countBy = (st: string) => data?.summary.find((s) => s.status === st)?.count ?? 0
  const syncedCount = countBy('synced')
  const pendingCount = countBy('pending') + countBy('running')
  const failedCount = countBy('failed')

  const columns: TableColumnsType<ErpSyncItem> = [
    {
      title: 'IMEI / 序列号',
      key: 'imei',
      width: 220,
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
      width: 84,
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
      title: '同步状态',
      dataIndex: 'status',
      key: 'status',
      width: 116,
      render: (status: string) => <ErpStatusBadge status={status} />,
    },
    {
      title: '重试 / HTTP',
      key: 'retry',
      width: 126,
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
      width: 168,
      render: (_, item) => (
        <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
          {formatTime(item.synced_at || item.created_at)}
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 96,
      align: 'right',
      render: (_, item) =>
        item.status !== 'synced' ? (
          <Button
            size="small"
            icon={<SyncOutlined spin={retryingId === item.inspection_id} />}
            loading={retryingId === item.inspection_id}
            onClick={() => void retry(item.inspection_id)}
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
    <DataTableShell
      error={error}
      toolbar={
        <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
          <Space size={10} wrap align="center">
            <Segmented
              value={statusFilter}
              onChange={(value) => setStatusFilter(String(value))}
              options={FILTER_OPTIONS}
            />
            <Tag icon={<CheckCircleOutlined />} color="success" variant="filled" style={{ margin: 0 }}>
              已同步 <span className="font-mono">{syncedCount}</span>
            </Tag>
            <Tag icon={<ClockCircleOutlined />} color="processing" variant="filled" style={{ margin: 0 }}>
              待同步 <span className="font-mono">{pendingCount}</span>
            </Tag>
            <Tag
              icon={<CloseCircleOutlined />}
              color={failedCount > 0 ? 'error' : 'default'}
              variant="filled"
              style={{ margin: 0 }}
            >
              失败 <span className="font-mono">{failedCount}</span>
            </Tag>
          </Space>

          <Tooltip title="刷新">
            <Button
              icon={<ReloadOutlined />}
              aria-label="刷新"
              loading={loading}
              onClick={() => void refresh()}
            />
          </Tooltip>
        </Flex>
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
        <Table<ErpSyncItem>
          rowKey="inspection_id"
          size="small"
          columns={columns}
          dataSource={data?.items ?? []}
          loading={loading}
          pagination={false}
          scroll={{ x: 860, y: bodyHeight }}
          locale={{ emptyText: '暂无同步记录' }}
        />
      )}
    </DataTableShell>
  )
}
