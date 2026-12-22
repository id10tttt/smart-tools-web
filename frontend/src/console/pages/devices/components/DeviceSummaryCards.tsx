import { Card, Col, Descriptions, Row, Space, Tag, Typography } from 'antd'
import {
  FileDoneOutlined,
  InfoCircleOutlined,
  MobileOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import type { DeviceListItem } from '../../../api/types'
import { formatTime } from '../../../utils/format'

const { Text } = Typography

interface DeviceSummaryCardsProps {
  device: DeviceListItem
}

function formatCapacity(device: DeviceListItem): string {
  if (device.storage_label) return device.storage_label
  if (!device.total_disk_capacity || device.total_disk_capacity <= 0) return '-'
  const gb = device.total_disk_capacity / 1_000_000_000
  if (gb >= 1000) return `${Number((gb / 1000).toFixed(1))} TB`
  return `${Math.round(gb)} GB`
}

export function DeviceSummaryCards({ device }: DeviceSummaryCardsProps) {
  const osVersion = [device.product_version, device.build_version ? `(${device.build_version})` : '']
    .filter(Boolean)
    .join(' ')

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
                <Text className="font-mono">{device.sku || '-'}</Text>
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
              <Descriptions.Item label="OEM">{device.oem_status || '-'}</Descriptions.Item>
              <Descriptions.Item label="MDM">{device.mdm_status || '-'}</Descriptions.Item>
              <Descriptions.Item label="iCloud">{device.icloud_status || '-'}</Descriptions.Item>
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
          <Descriptions.Item label="机型">{device.marketing_name || device.product_type || '-'}</Descriptions.Item>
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
          <Descriptions.Item label="存储容量">{formatCapacity(device)}</Descriptions.Item>
          <Descriptions.Item label="颜色">
            {device.color || device.enclosure_color_code || device.device_color_code || '-'}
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
