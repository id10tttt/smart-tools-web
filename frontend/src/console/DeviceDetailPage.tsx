import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Button,
  Card,
  Col,
  Collapse,
  Descriptions,
  Empty,
  Flex,
  Row,
  Space,
  Spin,
  Statistic,
  Table,
  Tag,
  Timeline,
  Typography,
  theme,
  type TableColumnsType,
} from 'antd'
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DownloadOutlined,
  ExportOutlined,
  PrinterOutlined,
  ReloadOutlined,
  SyncOutlined,
} from '@ant-design/icons'
import {
  ConsoleApiError,
  downloadInspectionJson,
  getDeviceAttachments,
  getDeviceInspections,
  getDeviceProfile,
  getDeviceTimeline,
  getInspectionDetail,
  retryErpSync,
  type DeviceAttachment,
  type DeviceListItem,
  type InspectionDetail,
  type TimelineEvent,
} from './consoleApi'
import { ErpStatusBadge } from './DevicesPage'

const { Title, Text } = Typography

function formatTime(iso?: string | null): string {
  if (!iso) return '-'
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('zh-CN', { hour12: false })
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const COUNT_LABELS: Array<{ key: 'passed' | 'failed' | 'skipped' | 'unknown'; label: string }> = [
  { key: 'passed', label: '通过' },
  { key: 'failed', label: '失败' },
  { key: 'skipped', label: '跳过' },
  { key: 'unknown', label: '未知' },
]

export function DeviceDetailPage() {
  const { uuid } = useParams<{ uuid: string }>()
  const navigate = useNavigate()
  const { token } = theme.useToken()

  const [device, setDevice] = useState<DeviceListItem | null>(null)
  const [timeline, setTimeline] = useState<TimelineEvent[]>([])
  const [inspections, setInspections] = useState<
    Array<{ uuid: string; completed_at: string; grade?: string | null; status: string; counts: Record<string, number> }>
  >([])
  const [attachments, setAttachments] = useState<DeviceAttachment[]>([])
  const [selectedInspection, setSelectedInspection] = useState<InspectionDetail | null>(null)
  const [loadingInspection, setLoadingInspection] = useState(false)
  const [retryingSync, setRetryingSync] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const selectInspection = useCallback(
    async (inspUuid: string) => {
      setLoadingInspection(true)
      try {
        const detail = await getInspectionDetail(inspUuid)
        setSelectedInspection(detail)
      } catch (err) {
        if (err instanceof ConsoleApiError && err.status === 401) {
          navigate('/console/login', { replace: true })
          return
        }
        setError(err instanceof Error ? err.message : '加载质检报告详情失败')
      } finally {
        setLoadingInspection(false)
      }
    },
    [navigate]
  )

  const loadAll = useCallback(async () => {
    if (!uuid) return
    setLoading(true)
    setError(null)
    try {
      const [profileRes, timelineRes, inspRes, attRes] = await Promise.all([
        getDeviceProfile(uuid),
        getDeviceTimeline(uuid, null, 50),
        getDeviceInspections(uuid, 30),
        getDeviceAttachments(uuid, 50),
      ])
      setDevice(profileRes)
      setTimeline(timelineRes.items)
      setInspections(inspRes.items)
      setAttachments(attRes.items)
      if (inspRes.items.length > 0) {
        await selectInspection(inspRes.items[0].uuid)
      } else {
        setSelectedInspection(null)
      }
    } catch (err) {
      if (err instanceof ConsoleApiError && err.status === 401) {
        navigate('/console/login', { replace: true })
        return
      }
      setError(err instanceof Error ? err.message : '加载设备详情失败')
    } finally {
      setLoading(false)
    }
  }, [uuid, navigate, selectInspection])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  const handleRetrySync = async () => {
    if (!selectedInspection) return
    setRetryingSync(true)
    try {
      await retryErpSync(selectedInspection.uuid)
      await selectInspection(selectedInspection.uuid)
    } catch (err) {
      setError(err instanceof Error ? err.message : '重试同步失败')
    } finally {
      setRetryingSync(false)
    }
  }

  if (loading) {
    return (
      <Flex justify="center" align="center" style={{ minHeight: '50vh' }}>
        <Spin size="large" />
      </Flex>
    )
  }

  if (error || !device) {
    return (
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/console/devices')}>
          返回列表
        </Button>
        <Alert type="error" showIcon title={error || '设备不存在'} />
      </Space>
    )
  }

  const specSummary = [device.marketing_name || device.product_type, device.color, device.storage_label, device.sku]
    .filter(Boolean)
    .join(' · ')

  const itemColumns: TableColumnsType<InspectionDetail['items'][number]> = [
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
            <Tag color="success" icon={<CheckCircleOutlined />}>
              通过
            </Tag>
          )
        }
        if (status === 'fail') {
          return (
            <Tag color="error" icon={<CloseCircleOutlined />}>
              失败
            </Tag>
          )
        }
        return <Tag>{status}</Tag>
      },
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      render: (remark?: string | null) => <Text type="secondary">{remark || '-'}</Text>,
    },
  ]

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <Flex justify="space-between" align="center" wrap="wrap" gap={12} className="print:hidden">
        <Space size={12} align="center">
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/console/devices')}>
            返回
          </Button>
          <div>
            <Title level={4} className="font-mono" style={{ margin: 0 }}>
              {device.imei || device.serial_number || device.uuid}
            </Title>
            {specSummary && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                {specSummary}
              </Text>
            )}
          </div>
        </Space>

        <Button icon={<ReloadOutlined />} onClick={() => void loadAll()}>
          刷新
        </Button>
      </Flex>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card size="small" title="设备标识">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="IMEI">
                <Text className="font-mono">{device.imei || '-'}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="IMEI2">
                <Text className="font-mono">{device.imei2 || '-'}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="SN">
                <Text className="font-mono">{device.serial_number || '-'}</Text>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card size="small" title="电池与硬件">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="电池健康">
                <Text className="font-mono">
                  {device.battery_capacity != null ? `${device.battery_capacity}%` : '-'}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="充电循环">
                <Text className="font-mono">{device.cycle_count ?? '-'}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="SKU">
                <Text className="font-mono">{device.sku || '-'}</Text>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card size="small" title="锁状态">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="OEM">{device.oem_status || '-'}</Descriptions.Item>
              <Descriptions.Item label="MDM">{device.mdm_status || '-'}</Descriptions.Item>
              <Descriptions.Item label="iCloud">{device.icloud_status || '-'}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card size="small" title="最近记录">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="最新评级">
                {device.latest_grade ? <Tag color="green">{device.latest_grade}</Tag> : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                <Text className="font-mono" style={{ fontSize: 12 }}>
                  {formatTime(device.created_at)}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="最近上报">
                <Text className="font-mono" style={{ fontSize: 12 }}>
                  {formatTime(device.last_seen_at)}
                </Text>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title={
              <Space>
                <span>质检报告</span>
                <Tag>{inspections.length}</Tag>
              </Space>
            }
            extra={
              selectedInspection && (
                <Space className="print:hidden">
                  <Button
                    type="primary"
                    size="small"
                    icon={<DownloadOutlined />}
                    onClick={() => void downloadInspectionJson(selectedInspection.uuid, device.imei)}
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
                      onClick={() => void selectInspection(insp.uuid)}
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
                        onClick={() => void handleRetrySync()}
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
                    <Table
                      rowKey={(item) => `${item.item_type}-${item.item_key}-${item.sequence}`}
                      columns={itemColumns}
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
        </Col>

        <Col xs={24} lg={8}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card
              size="small"
              title={
                <Space>
                  <span>附件</span>
                  <Tag>{attachments.length}</Tag>
                </Space>
              }
            >
              {attachments.length === 0 ? (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无附件" />
              ) : (
                <Space orientation="vertical" size={10} style={{ width: '100%' }}>
                  {attachments.map((att) => (
                    <Flex
                      key={att.uuid}
                      justify="space-between"
                      align="center"
                      gap={8}
                      style={{
                        padding: '8px 12px',
                        borderRadius: token.borderRadius,
                        border: `1px solid ${token.colorBorderSecondary}`,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <Text strong ellipsis style={{ display: 'block' }}>
                          {att.filename}
                        </Text>
                        <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
                          {att.category} · {formatBytes(att.size_bytes)}
                        </Text>
                      </div>
                      {att.download_url && (
                        <Button
                          size="small"
                          type="link"
                          icon={<ExportOutlined />}
                          href={att.download_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          查看
                        </Button>
                      )}
                    </Flex>
                  ))}
                </Space>
              )}
            </Card>

            <Card
              size="small"
              title={
                <Space>
                  <span>生命周期</span>
                  <Tag>{timeline.length}</Tag>
                </Space>
              }
            >
              {timeline.length === 0 ? (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无记录" />
              ) : (
                <Timeline
                  items={timeline.map((ev) => ({
                    color:
                      ev.kind === 'component'
                        ? 'orange'
                        : ev.kind === 'snapshot'
                          ? 'blue'
                          : ev.kind === 'inspection'
                            ? 'green'
                            : 'purple',
                    children: (
                      <div>
                        <Flex justify="space-between" gap={8} wrap="wrap">
                          <Text strong>
                            {ev.kind === 'component'
                              ? `部件更换 (${ev.part})`
                              : ev.kind === 'snapshot'
                                ? '设备快照'
                                : ev.kind === 'inspection'
                                  ? '质检报告'
                                  : '附件上传'}
                          </Text>
                          <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                            {formatTime(ev.moment)}
                          </Text>
                        </Flex>
                        <Text
                          type="secondary"
                          ellipsis
                          className="font-mono"
                          style={{ fontSize: 11, display: 'block' }}
                        >
                          {ev.uuid}
                        </Text>
                      </div>
                    ),
                  }))}
                />
              )}
            </Card>
          </Space>
        </Col>
      </Row>
    </Space>
  )
}
