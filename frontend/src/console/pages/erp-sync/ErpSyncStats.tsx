import { Card, Col, Row, Statistic, theme } from 'antd'
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons'

interface ErpSyncStatsProps {
  synced: number
  pending: number
  failed: number
}

export function ErpSyncStats({ synced, pending, failed }: ErpSyncStatsProps) {
  const { token } = theme.useToken()

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={8}>
        <Card size="small">
          <Statistic
            title="已同步"
            value={synced}
            prefix={<CheckCircleOutlined />}
            styles={{ content: { color: token.colorSuccess } }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={8}>
        <Card size="small">
          <Statistic
            title="待同步"
            value={pending}
            prefix={<ClockCircleOutlined />}
            styles={{ content: { color: token.colorWarning } }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={8}>
        <Card size="small">
          <Statistic
            title="同步失败"
            value={failed}
            prefix={<CloseCircleOutlined />}
            styles={{ content: { color: token.colorError } }}
          />
        </Card>
      </Col>
    </Row>
  )
}
