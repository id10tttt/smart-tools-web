import {
  Button,
  Card,
  Col,
  Collapse,
  Empty,
  Flex,
  Row,
  Space,
  Spin,
  Statistic,
  Table,
  Tag,
  Typography,
  theme,
  type TableColumnsType,
} from 'antd'
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DownloadOutlined,
  FileDoneOutlined,
  PrinterOutlined,
  SyncOutlined,
} from '@ant-design/icons'
import { downloadInspectionJson } from '../../../api/devices'
import type {
  DeviceInspectionSummary,
  InspectionDetail,
  InspectionItem,
} from '../../../api/types'
import { ErpStatusBadge } from '../../../components/ErpStatusBadge'
import { formatTime } from '../../../utils/format'

const { Text } = Typography

const COUNT_LABELS: Array<{ key: 'passed' | 'failed' | 'skipped' | 'unknown'; label: string }> = [
  { key: 'passed', label: '通过' },
  { key: 'failed', label: '失败' },
  { key: 'skipped', label: '跳过' },
  { key: 'unknown', label: '未知' },
]

interface InspectionReportCardProps {
  imei?: string | null
  inspections: DeviceInspectionSummary[]
  selectedInspection: InspectionDetail | null
  loadingInspection: boolean
  retryingSync: boolean
  onSelectInspection: (uuid: string) => void
  onRetrySync: () => void
}

const ITEM_COLUMNS: TableColumnsType<InspectionItem> = [
  {
    title: '检测项目',
    key: 'title',
    render: (_, item) => <Text>{item.title || item.item_key}</Text>,
  },
  {
    title: '类型',
    dataIndex: 'item_type',
    key: 'item_type',
    width: 140,
    render: (value: string) => (
      <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
        {value}
      </Text>
    ),
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 100,
    render: (status: string) => {
      if (status === 'pass') {
        return (
          <Tag color="success" icon={<CheckCircleOutlined />} variant="filled">
            通过
          </Tag>
        )
      }
      if (status === 'fail') {
        return (
          <Tag color="error" icon={<CloseCircleOutlined />} variant="filled">
            失败
          </Tag>
        )
      }
      return <Tag variant="filled">{status}</Tag>
    },
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    render: (remark?: string | null) => <Text type="secondary">{remark || '-'}</Text>,
  },
]

export function InspectionReportCard({
  imei,
  inspections,
  selectedInspection,
  loadingInspection,
  retryingSync,
  onSelectInspection,
  onRetrySync,
}: InspectionReportCardProps) {
  const { token } = theme.useToken()

  return (
    <Card
      title={
        <Space size={8}>
          <FileDoneOutlined />
          <span>质检报告</span>
          <Tag variant="filled">{inspections.length}</Tag>
        </Space>
      }
      extra={
        selectedInspection && (
          <Space className="print:hidden">
            <Button
              type="primary"
              size="small"
              icon={<DownloadOutlined />}
              onClick={() => void downloadInspectionJson(selectedInspection.uuid, imei)}
            >
              下载 JSON
            </Button>
            <Button size="small" icon={<PrinterOutlined />} onClick={() => window.print()}>
              打印 / PDF
            </Button>
          </Space>
        )
      }
    >
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        {inspections.length > 1 && (
          <Flex gap={8} wrap="wrap" className="print:hidden">
            {inspections.map((insp, idx) => (
              <Button
                key={insp.uuid}
                size="small"
                type={selectedInspection?.uuid === insp.uuid ? 'primary' : 'default'}
                onClick={() => onSelectInspection(insp.uuid)}
              >
                #{inspections.length - idx} · {insp.grade || '-'} · {formatTime(insp.completed_at)}
              </Button>
            ))}
          </Flex>
        )}

        {loadingInspection ? (
          <Flex justify="center" style={{ padding: 48 }}>
            <Spin />
          </Flex>
        ) : !selectedInspection ? (
          <Empty description="暂无质检报告" />
        ) : (
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Flex
              justify="space-between"
              align="center"
              wrap="wrap"
              gap={12}
              style={{
                padding: '10px 14px',
                borderRadius: token.borderRadius,
                background: token.colorFillQuaternary,
                border: `1px solid ${token.colorBorderSecondary}`,
              }}
            >
              <Space wrap size={12}>
                <Text type="secondary">ERP 同步：</Text>
                <ErpStatusBadge status={selectedInspection.erp_sync?.status} />
                {selectedInspection.erp_sync?.synced_at && (
                  <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
                    {formatTime(selectedInspection.erp_sync.synced_at)}
                  </Text>
                )}
                {selectedInspection.erp_sync?.last_error && (
                  <Text type="danger" className="font-mono" style={{ fontSize: 12 }}>
                    {selectedInspection.erp_sync.last_error}
                  </Text>
                )}
              </Space>

              {selectedInspection.erp_sync && selectedInspection.erp_sync.status !== 'synced' && (
                <Button
                  size="small"
                  icon={<SyncOutlined spin={retryingSync} />}
                  loading={retryingSync}
                  onClick={onRetrySync}
                  className="print:hidden"
                >
                  重试同步
                </Button>
              )}
            </Flex>

            <Row gutter={[12, 12]}>
              {COUNT_LABELS.map(({ key, label }) => (
                <Col xs={12} sm={6} key={key}>
                  <Card size="small">
                    <Statistic title={label} value={selectedInspection.counts?.[key] ?? 0} />
                  </Card>
                </Col>
              ))}
            </Row>

            {selectedInspection.items.length > 0 ? (
              <Table<InspectionItem>
                rowKey={(item) => `${item.item_type}-${item.item_key}-${item.sequence}`}
                columns={ITEM_COLUMNS}
                dataSource={selectedInspection.items}
                pagination={false}
                size="small"
                scroll={{ x: 520 }}
              />
            ) : (
              <Collapse
                items={[
                  {
                    key: 'raw',
                    label: '原始质检数据',
                    children: (
                      <pre
                        className="font-mono"
                        style={{
                          margin: 0,
                          maxHeight: 360,
                          overflow: 'auto',
                          fontSize: 12,
                        }}
                      >
                        {JSON.stringify(selectedInspection.report, null, 2)}
                      </pre>
                    ),
                  },
                ]}
              />
            )}
          </Space>
        )}
      </Space>
    </Card>
  )
}
