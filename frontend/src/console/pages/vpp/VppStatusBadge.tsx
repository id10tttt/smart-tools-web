import { Tag } from 'antd'
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  CloudUploadOutlined,
  RollbackOutlined,
  SafetyCertificateOutlined,
  SyncOutlined,
} from '@ant-design/icons'
import type { VppLicenseItem, VppTaskItem } from '../../api/vpp'

export function VppTaskStatusBadge({ status }: { status: VppTaskItem['status'] }) {
  switch (status) {
    case 'queued':
      return (
        <Tag icon={<ClockCircleOutlined />} color="default" variant="filled" style={{ margin: 0 }}>
          排队中
        </Tag>
      )
    case 'submitted':
      return (
        <Tag icon={<SyncOutlined spin />} color="processing" variant="filled" style={{ margin: 0 }}>
          等待 Apple
        </Tag>
      )
    case 'verifying':
      return (
        <Tag icon={<SyncOutlined spin />} color="cyan" variant="filled" style={{ margin: 0 }}>
          核实许可
        </Tag>
      )
    case 'ready':
      return (
        <Tag
          icon={<SafetyCertificateOutlined />}
          color="blue"
          variant="filled"
          style={{ margin: 0 }}
        >
          许可就绪
        </Tag>
      )
    case 'installed':
      return (
        <Tag icon={<CheckCircleOutlined />} color="success" variant="filled" style={{ margin: 0 }}>
          已安装
        </Tag>
      )
    case 'install_failed':
      return (
        <Tag icon={<CloseCircleOutlined />} color="warning" variant="filled" style={{ margin: 0 }}>
          安装失败
        </Tag>
      )
    case 'revoked':
      return (
        <Tag icon={<RollbackOutlined />} color="purple" variant="filled" style={{ margin: 0 }}>
          已回收
        </Tag>
      )
    case 'failed':
      return (
        <Tag icon={<CloseCircleOutlined />} color="error" variant="filled" style={{ margin: 0 }}>
          处理失败
        </Tag>
      )
    default:
      return (
        <Tag variant="filled" style={{ margin: 0 }}>
          {status}
        </Tag>
      )
  }
}

export function VppLicenseStateBadge({ state }: { state: VppLicenseItem['state'] }) {
  if (state === 'assigned') {
    return (
      <Tag icon={<CheckCircleOutlined />} color="success" variant="filled" style={{ margin: 0 }}>
        已分配
      </Tag>
    )
  }
  if (state === 'revoked') {
    return (
      <Tag icon={<RollbackOutlined />} color="default" variant="filled" style={{ margin: 0 }}>
        已回收
      </Tag>
    )
  }
  return (
    <Tag icon={<ClockCircleOutlined />} color="warning" variant="filled" style={{ margin: 0 }}>
      待核实
    </Tag>
  )
}

export function VppOperationBadge({ operation }: { operation: VppTaskItem['operation'] }) {
  if (operation === 'assign') {
    return (
      <Tag icon={<CloudUploadOutlined />} color="blue" variant="filled" style={{ margin: 0 }}>
        分配
      </Tag>
    )
  }
  return (
    <Tag icon={<RollbackOutlined />} color="orange" variant="filled" style={{ margin: 0 }}>
      回收
    </Tag>
  )
}
