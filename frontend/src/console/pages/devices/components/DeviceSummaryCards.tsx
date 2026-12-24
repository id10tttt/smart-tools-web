import { useMemo } from 'react'
import { Card, Col, Descriptions, Flex, Row, Space, Table, Tag, Tooltip, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  FileDoneOutlined,
  InfoCircleOutlined,
  MobileOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import {
  translateOemPart,
  translateOemReason,
  translateOemStatus,
} from '../../../../i18n/reportTranslator'
import type { OemPart } from '../../../../services/inspectionReportApi'
import {
  buildInspectionReportFromDetail,
  normalizeSecurityChecks,
  type NormalizedIcloud,
  type NormalizedMdm,
  type NormalizedOem,
  type SecurityLevel,
} from '../../../../utils/inspectionReportHelpers'
import type { DeviceListItem, InspectionDetail } from '../../../api/types'
import { resolveDeviceDisplay } from '../../../utils/deviceDisplay'
import { formatTime } from '../../../utils/format'

const { Text } = Typography
const CONSOLE_LOCALE = 'zh-CN' as const

interface DeviceSummaryCardsProps {
  device: DeviceListItem
  selectedInspection: InspectionDetail | null
  loadingInspection?: boolean
}

interface OemPartRow extends OemPart {
  key: string
}

function getTagColor(level: SecurityLevel): 'success' | 'warning' | 'error' {
  if (level === 'danger') return 'error'
  if (level === 'warning') return 'warning'
  return 'success'
}

function getPartTagColor(status?: string): 'success' | 'warning' | 'error' | 'default' {
  if (status === 'Abnormal' || status === 'Mismatch') return 'error'
  if (status === 'Repaired' || status === 'Warning') return 'warning'
  if (status === 'Match') return 'success'
  return 'default'
}

function renderStatusIcon(level: SecurityLevel) {
  if (level === 'danger') return <CloseCircleOutlined aria-hidden="true" />
  if (level === 'warning') return <ExclamationCircleOutlined aria-hidden="true" />
  return <CheckCircleOutlined aria-hidden="true" />
}

function getOemLabel(oem: NormalizedOem): string {
  switch (oem.code) {
    case 'abnormal':
      return '异常'
    case 'mismatch':
      return '不一致'
    case 'repaired':
      return '已维修'
    case 'warning':
      return '待复核'
    case 'match':
      return '原装一致'
    default:
      return '正常'
  }
}

function getMdmLabel(mdm: NormalizedMdm): string {
  switch (mdm.code) {
    case 'detected':
      return '已检测到'
    case 'failed':
      return '检测失败'
    case 'incomplete':
      return '检测不完整'
    case 'not_found':
      return '未检测到'
    default:
      return '正常'
  }
}

function getIcloudLabel(icloud: NormalizedIcloud): string {
  switch (icloud.code) {
    case 'associated':
      return '已关联'
    case 'not_associated':
      return '未关联'
    default:
      return '正常'
  }
}

export function DeviceSummaryCards({
  device,
  selectedInspection,
  loadingInspection = false,
}: DeviceSummaryCardsProps) {
  const display = resolveDeviceDisplay(device)
  const osVersion = [device.product_version, device.build_version ? `(${device.build_version})` : '']
    .filter(Boolean)
    .join(' ')

  const securityChecks = useMemo(() => {
    if (!selectedInspection) return null
    const report = buildInspectionReportFromDetail(selectedInspection, device)
    return normalizeSecurityChecks(report)
  }, [selectedInspection, device])

  const oemPartRows = useMemo<OemPartRow[]>(() => {
    if (!securityChecks || securityChecks.oem.parts.length === 0) return []
    return securityChecks.oem.parts.map((part, idx) => ({
      ...part,
      key: `${part.Name || 'part'}-${idx}`,
    }))
  }, [securityChecks])

  const mdmActiveFlags = useMemo(() => {
    if (!securityChecks || securityChecks.mdm.isDefault) return []
    const flags: string[] = []
    if (securityChecks.mdm.supervised === true) flags.push('已监管')
    if (securityChecks.mdm.hasProfile === true) flags.push('含描述文件')
    if (securityChecks.mdm.isUnremovable === true) flags.push('不可移除')
    return flags
  }, [securityChecks])

  const oemColumns: ColumnsType<OemPartRow> = useMemo(
    () => [
      {
        title: '配件',
        dataIndex: 'Name',
        key: 'Name',
        width: 132,
        render: (name?: string) => (
          <Text strong className="whitespace-nowrap">
            {translateOemPart(name || '', CONSOLE_LOCALE) || '-'}
          </Text>
        ),
      },
      {
        title: '状态',
        dataIndex: 'Status',
        key: 'Status',
        width: 108,
        render: (status?: string) => (
          <Tag
            color={getPartTagColor(status)}
            variant="filled"
            style={{ marginInlineEnd: 0 }}
            className="whitespace-nowrap"
          >
            {translateOemStatus(status || 'Unknown', CONSOLE_LOCALE)}
          </Tag>
        ),
      },
      {
        title: '出厂序列号',
        dataIndex: 'FactorySerial',
        key: 'FactorySerial',
        width: 220,
        render: (serial?: string | null) =>
          serial ? (
            <Text className="font-mono text-xs" copyable={{ tooltips: ['复制出厂序列号', '已复制'] }}>
              {serial}
            </Text>
          ) : (
            <Text type="secondary" className="font-mono text-xs">
              —
            </Text>
          ),
      },
      {
        title: '当前序列号',
        dataIndex: 'CurrentSerial',
        key: 'CurrentSerial',
        width: 220,
        render: (serial: string | null | undefined, record: OemPartRow) => {
          if (!serial) {
            return (
              <Text type="secondary" className="font-mono text-xs">
                —
              </Text>
            )
          }
          const isMismatch =
            record.Status === 'Mismatch' ||
            record.Status === 'Abnormal' ||
            (Boolean(record.FactorySerial) && record.FactorySerial !== serial)
          return (
            <Text
              type={isMismatch ? 'danger' : undefined}
              className="font-mono text-xs"
              copyable={{ tooltips: ['复制当前序列号', '已复制'] }}
            >
              {serial}
            </Text>
          )
        },
      },
      {
        title: '比对说明',
        dataIndex: 'Reason',
        key: 'Reason',
        render: (reason?: string | null) => (
          <Text type="secondary" className="text-xs">
            {translateOemReason(reason, CONSOLE_LOCALE)}
          </Text>
        ),
      },
    ],
    []
  )

  const renderEmptyLockValue = () => (
    <Text type="secondary">{loadingInspection ? '解析中…' : '-'}</Text>
  )

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card
            size="small"
            title={
              <Space size={8}>
                <MobileOutlined />
                <span>设备标识</span>
              </Space>
            }
            style={{ height: '100%' }}
          >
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
          <Card
            size="small"
            title={
              <Space size={8}>
                <ThunderboltOutlined />
                <span>电池与硬件</span>
              </Space>
            }
            style={{ height: '100%' }}
          >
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
                <Text className="font-mono">{display.skuLabel || '-'}</Text>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            size="small"
            title={
              <Space size={8}>
                <SafetyCertificateOutlined />
                <span>锁状态</span>
              </Space>
            }
            style={{ height: '100%' }}
          >
            <Descriptions column={1} size="small">
              <Descriptions.Item label="OEM">
                {securityChecks ? (
                  <Flex align="center" gap={6} wrap="wrap">
                    <Tag
                      icon={renderStatusIcon(securityChecks.oem.level)}
                      color={getTagColor(securityChecks.oem.level)}
                      variant="filled"
                      style={{ marginInlineEnd: 0 }}
                      className="whitespace-nowrap"
                    >
                      {getOemLabel(securityChecks.oem)}
                    </Tag>
                    {securityChecks.oem.parts.length > 0 && (
                      <Text
                        type={securityChecks.oem.issueCount > 0 ? 'danger' : 'secondary'}
                        className="whitespace-nowrap text-xs"
                      >
                        {securityChecks.oem.issueCount > 0
                          ? `${securityChecks.oem.issueCount}/${securityChecks.oem.parts.length} 项异常`
                          : `${securityChecks.oem.parts.length} 项配件`}
                      </Text>
                    )}
                  </Flex>
                ) : (
                  renderEmptyLockValue()
                )}
              </Descriptions.Item>

              <Descriptions.Item label="MDM">
                {securityChecks ? (
                  <Flex align="center" gap={6} wrap="wrap">
                    <Tooltip title={mdmActiveFlags.length > 0 ? mdmActiveFlags.join(' · ') : undefined}>
                      <Tag
                        icon={renderStatusIcon(securityChecks.mdm.level)}
                        color={getTagColor(securityChecks.mdm.level)}
                        variant="filled"
                        style={{ marginInlineEnd: 0 }}
                        className="whitespace-nowrap"
                      >
                        {getMdmLabel(securityChecks.mdm)}
                      </Tag>
                    </Tooltip>
                    {mdmActiveFlags.length > 0 && (
                      <Text type="danger" className="text-xs">
                        {mdmActiveFlags.join(' · ')}
                      </Text>
                    )}
                  </Flex>
                ) : (
                  renderEmptyLockValue()
                )}
              </Descriptions.Item>

              <Descriptions.Item label="iCloud">
                {securityChecks ? (
                  <Tag
                    icon={renderStatusIcon(securityChecks.icloud.level)}
                    color={getTagColor(securityChecks.icloud.level)}
                    variant="filled"
                    style={{ marginInlineEnd: 0 }}
                    className="whitespace-nowrap"
                  >
                    {getIcloudLabel(securityChecks.icloud)}
                  </Tag>
                ) : (
                  renderEmptyLockValue()
                )}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            size="small"
            title={
              <Space size={8}>
                <FileDoneOutlined />
                <span>最近记录</span>
              </Space>
            }
            style={{ height: '100%' }}
          >
            <Descriptions column={1} size="small">
              <Descriptions.Item label="最新评级">
                {device.latest_grade ? (
                  <Tag color="green" variant="filled">
                    {device.latest_grade}
                  </Tag>
                ) : (
                  '-'
                )}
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

      {securityChecks && oemPartRows.length > 0 && (
        <Card
          size="small"
          title={
            <Space size={8}>
              <SafetyCertificateOutlined />
              <span>OEM 配件序列号比对</span>
              <Tag
                icon={renderStatusIcon(securityChecks.oem.level)}
                color={getTagColor(securityChecks.oem.level)}
                variant="filled"
                style={{ marginInlineEnd: 0 }}
                className="whitespace-nowrap"
              >
                {getOemLabel(securityChecks.oem)}
              </Tag>
            </Space>
          }
          extra={
            <Space size={8}>
              <Text type="secondary" className="text-xs">
                共 {oemPartRows.length} 项
              </Text>
              {securityChecks.oem.issueCount > 0 ? (
                <Text type="danger" className="text-xs font-medium">
                  {securityChecks.oem.issueCount} 项异常
                </Text>
              ) : (
                <Text type="success" className="text-xs font-medium">
                  全部一致
                </Text>
              )}
            </Space>
          }
        >
          <Table<OemPartRow>
            size="small"
            columns={oemColumns}
            dataSource={oemPartRows}
            pagination={false}
            scroll={{ x: 680 }}
          />
        </Card>
      )}

      <Card
        size="small"
        title={
          <Space size={8}>
            <InfoCircleOutlined />
            <span>设备详细信息</span>
          </Space>
        }
      >
        <Descriptions column={{ xs: 1, sm: 2, lg: 4 }} size="small">
          <Descriptions.Item label="机型">{display.marketingName}</Descriptions.Item>
          <Descriptions.Item label="机型标识">
            <Text className="font-mono">{device.product_type || '-'}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="监管型号">
            <Text className="font-mono">{device.regulatory_model || '-'}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="型号代码">
            <Text className="font-mono">{device.model_number_raw || device.model_number || '-'}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="销售地区">
            <Text className="font-mono">{device.version || '-'}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="存储容量">{display.storageLabel || '-'}</Descriptions.Item>
          <Descriptions.Item label="颜色">
            {display.colorLabel || device.enclosure_color_code || device.device_color_code || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="系统版本">
            <Text className="font-mono">{osVersion || '-'}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="激活状态">{device.activation_state || '-'}</Descriptions.Item>
          <Descriptions.Item label="硬件代号">
            <Text className="font-mono">{device.hardware_model || '-'}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="UDID">
            <Text className="font-mono">{device.udid || '-'}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="主板序列号">
            <Text className="font-mono">{device.mlb_serial_number || '-'}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="电池序列号">
            <Text className="font-mono">{device.battery_serial_number || '-'}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="前摄序列号">
            <Text className="font-mono">{device.front_camera_serial_number || '-'}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="后摄序列号">
            <Text className="font-mono">{device.back_camera_serial_number || '-'}</Text>
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </Space>
  )
}
