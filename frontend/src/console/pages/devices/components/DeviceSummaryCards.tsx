import { Card, Col, Descriptions, Row, Space, Tag, Typography } from 'antd'
import {
  FileDoneOutlined,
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

export function DeviceSummaryCards({ device }: DeviceSummaryCardsProps) {
  return (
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
  )
}
