import { Link, useNavigate } from 'react-router-dom'
import {
  Button,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  type TableColumnsType,
} from 'antd'
import {
  FileDoneOutlined,
  PaperClipOutlined,
  ReloadOutlined,
  RightOutlined,
} from '@ant-design/icons'
import type { DeviceListItem } from '../../api/types'
import { DataTableShell } from '../../components/DataTableShell'
import { ErpStatusBadge } from '../../components/ErpStatusBadge'
import { useDevices } from '../../hooks/useDevices'
import { resolveDeviceDisplay } from '../../utils/deviceDisplay'
import { formatTime } from '../../utils/format'
import { DeviceFilterBar } from './DeviceFilterBar'

const { Text } = Typography

export function DevicesPage() {
  const navigate = useNavigate()
  const {
    items,
    page,
    limit,
    total,
    totalPages,
    loading,
    error,
    erpStatus,
    setQuery,
    setErpStatus,
    setPage,
    setLimit,
    refresh,
  } = useDevices()

  const columns: TableColumnsType<DeviceListItem> = [
    {
      title: 'IMEI / 序列号',
      key: 'imei',
      width: 220,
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
      title: '机型 / SKU',
      key: 'model',
      render: (_, dev) => {
        const display = resolveDeviceDisplay(dev)
        return (
          <div>
            <Text strong>{display.marketingName}</Text>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {display.specSummary || display.productType || '-'}
              </Text>
            </div>
          </div>
        )
      },
    },
    {
      title: '最新评级',
      dataIndex: 'latest_grade',
      key: 'latest_grade',
      width: 96,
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
      title: '质检 / 附件',
      key: 'counts',
      width: 124,
      render: (_, dev) => (
        <Space size={10} className="font-mono">
          <Text>
            <FileDoneOutlined style={{ marginRight: 4 }} />
            {dev.inspections_count}
          </Text>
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
      width: 116,
      render: (status?: string | null) => <ErpStatusBadge status={status} />,
    },
    {
      title: '创建时间',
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
      title: '操作',
      key: 'actions',
      width: 80,
      align: 'right',
      render: (_, dev) => (
        <Link to={`/console/devices/${dev.uuid}`} onClick={(e) => e.stopPropagation()}>
          详情 <RightOutlined style={{ fontSize: 11 }} />
        </Link>
      ),
    },
  ]

  return (
    <DataTableShell
      error={error}
      toolbar={
        <DeviceFilterBar
          erpStatus={erpStatus}
          onSearch={setQuery}
          onErpStatusChange={setErpStatus}
          extra={
            <Tooltip title="刷新">
              <Button
                icon={<ReloadOutlined />}
                aria-label="刷新"
                loading={loading}
                onClick={() => void refresh()}
              />
            </Tooltip>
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
        <Table<DeviceListItem>
          rowKey="uuid"
          size="small"
          columns={columns}
          dataSource={items}
          loading={loading}
          pagination={false}
          scroll={{ x: 860, y: bodyHeight }}
          locale={{ emptyText: '暂无设备记录' }}
          onRow={(record) => ({
            onClick: () => navigate(`/console/devices/${record.uuid}`),
            style: { cursor: 'pointer' },
          })}
        />
      )}
    </DataTableShell>
  )
}
