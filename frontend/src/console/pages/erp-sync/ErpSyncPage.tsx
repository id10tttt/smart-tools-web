import { Link } from 'react-router-dom'
import {
  Button,
  Empty,
  Flex,
  Grid,
  Segmented,
  Space,
  Spin,
  Table,
  Tag,
  Tooltip,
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
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isCompact = !screens.sm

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

  const items = data?.items ?? []

  return (
    <DataTableShell
      error={error}
      toolbar={
        <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
          <Flex align="center" wrap="wrap" gap={8} style={{ flex: isCompact ? '1 1 100%' : undefined }}>
            <Segmented
              block={isCompact}
              style={{ width: isCompact ? '100%' : undefined }}
              value={statusFilter}
              onChange={(value) => setStatusFilter(String(value))}
              options={FILTER_OPTIONS}
            />
            <Space size={6} wrap>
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
          </Flex>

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
      {(bodyHeight, isMobile) =>
        isMobile ? (
          <Spin spinning={loading}>
            {items.length === 0 ? (
              <div style={{ padding: '36px 16px' }}>
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无同步记录" />
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {items.map((item, idx) => (
                  <div
                    key={item.inspection_id}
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
                        <Link to={`/console/devices/${item.device_id}`} className="font-mono" style={{ fontWeight: 600 }}>
                          {item.imei || item.serial_number || item.device_id.slice(0, 8)}
                        </Link>
                        <div>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {item.marketing_name || item.serial_number || '-'}
                          </Text>
                        </div>
                      </div>
                      <Space size={6} style={{ flexShrink: 0 }}>
                        {item.grade && (
                          <Tag color="green" variant="filled" style={{ margin: 0 }}>
                            {item.grade}
                          </Tag>
                        )}
                        <ErpStatusBadge status={item.status} />
                      </Space>
                    </Flex>

                    {item.last_error && (
                      <div style={{ marginTop: 6 }}>
                        <Text
                          type="danger"
                          className="font-mono"
                          style={{ fontSize: 12, wordBreak: 'break-word' }}
                        >
                          {item.last_error}
                        </Text>
                      </div>
                    )}

                    <Flex justify="space-between" align="center" gap={8} style={{ marginTop: 8 }}>
                      <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                        第 {item.retry_count} 次 / HTTP {item.http_status ?? '-'} ·{' '}
                        {formatTime(item.synced_at || item.created_at)}
                      </Text>
                      {item.status !== 'synced' && (
                        <Button
                          size="small"
                          icon={<SyncOutlined spin={retryingId === item.inspection_id} />}
                          loading={retryingId === item.inspection_id}
                          onClick={() => void retry(item.inspection_id)}
                        >
                          重试
                        </Button>
                      )}
                    </Flex>
                  </div>
                ))}
              </div>
            )}
          </Spin>
        ) : (
          <Table<ErpSyncItem>
            rowKey="inspection_id"
            size="small"
            columns={columns}
            dataSource={items}
            loading={loading}
            pagination={false}
            scroll={bodyHeight !== undefined ? { x: 860, y: bodyHeight } : { x: 860 }}
            locale={{ emptyText: '暂无同步记录' }}
          />
        )
      }
    </DataTableShell>
  )
}
