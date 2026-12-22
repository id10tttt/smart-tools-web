import { Link } from 'react-router-dom'
import {
  Alert,
  Button,
  Card,
  Segmented,
  Space,
  Table,
  Tag,
  Typography,
  type TableColumnsType,
} from 'antd'
import { CloudSyncOutlined, ReloadOutlined, SyncOutlined } from '@ant-design/icons'
import type { ErpSyncItem } from '../../api/types'
import { ErpStatusBadge } from '../../components/ErpStatusBadge'
import { PageHeader } from '../../components/PageHeader'
import { TablePaginationBar } from '../../components/TablePaginationBar'
import { useErpSync } from '../../hooks/useErpSync'
import { formatTime } from '../../utils/format'
import { ErpSyncStats } from './ErpSyncStats'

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
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        icon={<CloudSyncOutlined />}
        title="ERP 同步"
        extra={
          <Button icon={<ReloadOutlined />} loading={loading} onClick={() => void refresh()}>
            刷新
          </Button>
        }
      />

      <ErpSyncStats
        synced={countBy('synced')}
        pending={countBy('pending') + countBy('running')}
        failed={countBy('failed')}
      />

      <Segmented
        value={statusFilter}
        onChange={(value) => setStatusFilter(String(value))}
        options={FILTER_OPTIONS}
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
