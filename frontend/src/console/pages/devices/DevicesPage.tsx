import { Link, useNavigate } from 'react-router-dom'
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
import {
  FileDoneOutlined,
  MobileOutlined,
  PaperClipOutlined,
  ReloadOutlined,
  RightOutlined,
} from '@ant-design/icons'
import type { DeviceListItem } from '../../api/types'
import { ErpStatusBadge } from '../../components/ErpStatusBadge'
import { PageHeader } from '../../components/PageHeader'
import { TablePaginationBar } from '../../components/TablePaginationBar'
import { useDevices } from '../../hooks/useDevices'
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
      width: 140,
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
      width: 88,
      align: 'right',
      render: (_, dev) => (
        <Link to={`/console/devices/${dev.uuid}`} onClick={(e) => e.stopPropagation()}>
          详情 <RightOutlined style={{ fontSize: 11 }} />
        </Link>
      ),
    },
  ]

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        icon={<MobileOutlined />}
        title="设备与 IMEI"
        extra={
          <Button icon={<ReloadOutlined />} loading={loading} onClick={() => void refresh()}>
            刷新
          </Button>
        }
      />

      <DeviceFilterBar
        erpStatus={erpStatus}
        onSearch={setQuery}
        onErpStatusChange={setErpStatus}
      />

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
