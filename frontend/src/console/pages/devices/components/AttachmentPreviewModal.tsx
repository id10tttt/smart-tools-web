import { Button, Empty, Flex, Modal, Space, Tag, Typography } from 'antd'
import { DownloadOutlined, SafetyCertificateOutlined } from '@ant-design/icons'
import type { DeviceAttachment } from '../../../api/types'
import { formatBytes } from '../../../utils/format'
import {
  getAttachmentMediaKind,
  getHighlightGifMeta,
  isHighlightGifAttachment,
} from './attachmentPreviewUtils'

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
  const isHighlightGif = attachment ? isHighlightGifAttachment(attachment) : false
  const highlightMeta = attachment && isHighlightGif ? getHighlightGifMeta(attachment) : null
  const url = attachment?.download_url

  return (
    <Modal
      open={Boolean(attachment)}
      onCancel={onClose}
      destroyOnHidden
      centered
      width={kind === 'pdf' ? 920 : isHighlightGif ? 460 : 760}
      title={
        attachment ? (
          <Space orientation="vertical" size={4} style={{ maxWidth: '92%' }}>
            <Flex align="center" gap={6} wrap="wrap">
              <Text strong ellipsis>
                {isHighlightGif ? '质检过程缩时回顾' : attachment.filename}
              </Text>
              {isHighlightGif && (
                <Tag color="orange" variant="filled" style={{ marginInlineEnd: 0 }}>
                  GIF
                </Tag>
              )}
              {highlightMeta && highlightMeta.maskedFaces !== null && highlightMeta.maskedFaces > 0 && (
                <Tag
                  color="success"
                  variant="filled"
                  icon={<SafetyCertificateOutlined />}
                  style={{ marginInlineEnd: 0 }}
                >
                  人脸已打码 ({highlightMeta.maskedFaces})
                </Tag>
              )}
            </Flex>
            <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
              {isHighlightGif && highlightMeta
                ? [
                    highlightMeta.durationSec !== null ? `${highlightMeta.durationSec}s` : null,
                    highlightMeta.frameCount !== null ? `${highlightMeta.frameCount} 帧` : null,
                    highlightMeta.completedSteps !== null ? `${highlightMeta.completedSteps} 项` : null,
                    formatBytes(attachment.size_bytes),
                  ]
                    .filter(Boolean)
                    .join(' · ')
                : `${attachment.category} · ${formatBytes(attachment.size_bytes)}`}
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
              {isHighlightGif ? '下载 GIF' : '下载原文件'}
            </Button>
          </Flex>
        ) : null
      }
    >
      {!attachment || !url ? (
        <Empty description="无法加载预览" />
      ) : isHighlightGif ? (
        <Flex
          justify="center"
          align="center"
          style={{
            padding: 16,
            borderRadius: 12,
            background: '#0f172a',
          }}
        >
          <img
            src={url}
            alt="质检过程缩时回顾"
            style={{
              maxHeight: '68vh',
              maxWidth: '100%',
              borderRadius: 10,
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </Flex>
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
