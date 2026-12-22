import { Tag } from 'antd'
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  MinusCircleOutlined,
} from '@ant-design/icons'

export function ErpStatusBadge({ status }: { status?: string | null }) {
  if (!status) {
    return (
      <Tag icon={<MinusCircleOutlined />} variant="filled">
        未上报
      </Tag>
    )
  }
  if (status === 'synced') {
    return (
      <Tag color="success" icon={<CheckCircleOutlined />} variant="filled">
        已同步
      </Tag>
    )
  }
  if (status === 'failed') {
    return (
      <Tag color="error" icon={<CloseCircleOutlined />} variant="filled">
        同步失败
      </Tag>
    )
  }
  return (
    <Tag color="warning" icon={<ClockCircleOutlined />} variant="filled">
      {status === 'running' ? '同步中' : '待同步'}
    </Tag>
  )
}
