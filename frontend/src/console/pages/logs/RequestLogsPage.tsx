import { useMemo, useState } from 'react'
import {
  Button,
  Table,
  Tag,
  Tooltip,
  Typography,
  type TableColumnsType,
} from 'antd'
import { EyeOutlined, ReloadOutlined } from '@ant-design/icons'
import type { RequestLogItem } from '../../api/types'
import { DataTableShell } from '../../components/DataTableShell'
import { StatusCodeBadge } from '../../components/StatusCodeBadge'
import { useRequestLogs } from '../../hooks/useRequestLogs'
import { formatTime } from '../../utils/format'
import { RequestLogDetailDrawer } from './RequestLogDetailDrawer'
import { RequestLogFilterBar } from './RequestLogFilterBar'

const { Text } = Typography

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
  const [selectedLog, setSelectedLog] = useState<RequestLogItem | null>(null)

  const columns: TableColumnsType<RequestLogItem> = useMemo(
    () => [
      {
        title: '时间',
        dataIndex: 'created_at',
        key: 'created_at',
        width: 168,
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
        width: 78,
        render: (code: number) => <StatusCodeBadge code={code} />,
      },
      {
        title: '耗时',
        dataIndex: 'duration_ms',
        key: 'duration_ms',
        width: 96,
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
        width: 156,
        render: (value?: string | null) => (
          <Text className="font-mono" style={{ fontSize: 12 }}>
            {value || '-'}
          </Text>
        ),
      },
      {
        title: '错误 / IP',
        key: 'error_ip',
        width: 156,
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
      {
        title: '详情',
        key: 'detail',
        width: 76,
        align: 'center',
        render: (_, log) => (
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={(e) => {
              e.stopPropagation()
              setSelectedLog(log)
            }}
          >
            查看
          </Button>
        ),
      },
    ],
    []
  )

  return (
    <>
      <DataTableShell
        error={error}
        toolbar={
          <RequestLogFilterBar
            filters={filters}
            onApply={setFilters}
            extra={
              <>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  自动保留近 7 天
                </Text>
                <Tooltip title="刷新">
                  <Button
                    icon={<ReloadOutlined />}
                    aria-label="刷新"
                    loading={loading}
                    onClick={() => void refresh()}
                  />
                </Tooltip>
              </>
            }
          />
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
          <Table<RequestLogItem>
            rowKey="id"
            size="small"
            columns={columns}
            dataSource={items}
            loading={loading}
            pagination={false}
            scroll={{ x: 1000, y: bodyHeight }}
            locale={{ emptyText: '暂无请求记录' }}
            onRow={(record) => ({
              onClick: () => setSelectedLog(record),
              style: { cursor: 'pointer' },
            })}
          />
        )}
      </DataTableShell>
      <RequestLogDetailDrawer log={selectedLog} onClose={() => setSelectedLog(null)} />
    </>
  )
}
