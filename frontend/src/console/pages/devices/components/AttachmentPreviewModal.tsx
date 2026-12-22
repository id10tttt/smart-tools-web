import { Button, Empty, Flex, Modal, Space, Typography } from 'antd'
import { DownloadOutlined } from '@ant-design/icons'
import type { DeviceAttachment } from '../../../api/types'
import { formatBytes } from '../../../utils/format'
import { getAttachmentMediaKind } from './attachmentPreviewUtils'

const { Text } = Typography

interface AttachmentPreviewModalProps {
  attachment: DeviceAttachment | null
  onClose: () => void
}

export function AttachmentPreviewModal({
  attachment,
  onClose,
}: AttachmentPreviewModalProps) {
  const kind = attachment ? getAttachmentMediaKind(attachment) : 'other'
  const url = attachment?.download_url

  return (
    <Modal
      open={Boolean(attachment)}
      onCancel={onClose}
      destroyOnHidden
      centered
      width={kind === 'pdf' ? 920 : 760}
      title={
        attachment ? (
          <Space orientation="vertical" size={0} style={{ maxWidth: '90%' }}>
            <Text strong ellipsis>
              {attachment.filename}
            </Text>
            <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
              {attachment.category} · {formatBytes(attachment.size_bytes)}
            </Text>
          </Space>
        ) : null
      }
      footer={
        url ? (
          <Flex justify="end" gap={8}>
            <Button onClick={onClose}>关闭</Button>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              href={url}
              download={attachment?.filename}
              target="_blank"
              rel="noreferrer"
            >
              下载原文件
            </Button>
          </Flex>
        ) : null
      }
    >
      {!attachment || !url ? (
        <Empty description="无法加载预览" />
      ) : kind === 'video' ? (
        <video
          src={url}
          controls
          autoPlay
          style={{ width: '100%', maxHeight: '70vh', borderRadius: 8, background: '#000' }}
        />
      ) : kind === 'audio' ? (
        <Flex justify="center" style={{ padding: '32px 0' }}>
          <audio src={url} controls autoPlay style={{ width: '100%' }} />
        </Flex>
      ) : kind === 'pdf' ? (
        <iframe
          src={url}
          title={attachment.filename}
          style={{ width: '100%', height: '72vh', border: 'none', borderRadius: 8 }}
        />
      ) : (
        <Empty description="当前文件类型暂不支持在线预览，请下载查看" />
      )}
    </Modal>
  )
}
