import { useMemo, useState } from 'react'
import { Button, Card, Empty, Flex, Image, Space, Tag, Typography, theme } from 'antd'
import {
  EyeOutlined,
  FileOutlined,
  FilePdfOutlined,
  PaperClipOutlined,
  PlayCircleOutlined,
  SoundOutlined,
} from '@ant-design/icons'
import type { DeviceAttachment } from '../../../api/types'
import { formatBytes } from '../../../utils/format'
import { AttachmentPreviewModal } from './AttachmentPreviewModal'
import { getAttachmentMediaKind, type AttachmentMediaKind } from './attachmentPreviewUtils'

const { Text } = Typography

interface AttachmentsCardProps {
  attachments: DeviceAttachment[]
}

function MediaIcon({ kind }: { kind: AttachmentMediaKind }) {
  switch (kind) {
    case 'video':
      return <PlayCircleOutlined style={{ fontSize: 18 }} />
    case 'audio':
      return <SoundOutlined style={{ fontSize: 18 }} />
    case 'pdf':
      return <FilePdfOutlined style={{ fontSize: 18 }} />
    default:
      return <FileOutlined style={{ fontSize: 18 }} />
  }
}

export function AttachmentsCard({ attachments }: AttachmentsCardProps) {
  const { token } = theme.useToken()
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false)
  const [imagePreviewIndex, setImagePreviewIndex] = useState(0)
  const [modalAttachment, setModalAttachment] = useState<DeviceAttachment | null>(null)

  const imageAttachments = useMemo(
    () =>
      attachments.filter(
        (att) => att.download_url && getAttachmentMediaKind(att) === 'image'
      ),
    [attachments]
  )

  const imageIndexByUuid = useMemo(() => {
    const map = new Map<string, number>()
    imageAttachments.forEach((att, idx) => map.set(att.uuid, idx))
    return map
  }, [imageAttachments])

  const handlePreview = (att: DeviceAttachment) => {
    if (!att.download_url) return
    const imgIdx = imageIndexByUuid.get(att.uuid)
    if (imgIdx !== undefined) {
      setImagePreviewIndex(imgIdx)
      setImagePreviewOpen(true)
      return
    }
    setModalAttachment(att)
  }

  return (
    <Card
      size="small"
      title={
        <Space size={8}>
          <PaperClipOutlined />
          <span>附件</span>
          <Tag variant="filled">{attachments.length}</Tag>
        </Space>
      }
    >
      {attachments.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无附件" />
      ) : (
        <>
          <Space orientation="vertical" size={10} style={{ width: '100%' }}>
            {attachments.map((att) => {
              const kind = getAttachmentMediaKind(att)
              const isImage = kind === 'image' && Boolean(att.download_url)

              return (
                <Flex
                  key={att.uuid}
                  justify="space-between"
                  align="center"
                  gap={10}
                  onClick={() => handlePreview(att)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: token.borderRadius,
                    border: `1px solid ${token.colorBorderSecondary}`,
                    cursor: att.download_url ? 'pointer' : 'default',
                  }}
                >
                  <Flex align="center" gap={10} style={{ minWidth: 0, flex: 1 }}>
                    {isImage ? (
                      <img
                        src={att.download_url}
                        alt={att.filename}
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 6,
                          objectFit: 'cover',
                          border: `1px solid ${token.colorBorderSecondary}`,
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <Flex
                        align="center"
                        justify="center"
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 6,
                          background: token.colorFillQuaternary,
                          color: token.colorTextSecondary,
                          flexShrink: 0,
                        }}
                      >
                        <MediaIcon kind={kind} />
                      </Flex>
                    )}

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <Text strong ellipsis style={{ display: 'block' }}>
                        {att.filename}
                      </Text>
                      <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
                        {att.category} · {formatBytes(att.size_bytes)}
                      </Text>
                    </div>
                  </Flex>

                  {att.download_url && (
                    <Button
                      size="small"
                      type="link"
                      icon={<EyeOutlined />}
                      onClick={(e) => {
                        e.stopPropagation()
                        handlePreview(att)
                      }}
                    >
                      预览
                    </Button>
                  )}
                </Flex>
              )
            })}
          </Space>

          {imageAttachments.length > 0 && (
            <Image.PreviewGroup
              items={imageAttachments.map((att) => ({
                src: att.download_url!,
                alt: att.filename,
              }))}
              preview={{
                open: imagePreviewOpen,
                current: imagePreviewIndex,
                onOpenChange: (open) => setImagePreviewOpen(open),
                onChange: (current) => setImagePreviewIndex(current),
              }}
            />
          )}

          <AttachmentPreviewModal
            attachment={modalAttachment}
            onClose={() => setModalAttachment(null)}
          />
        </>
      )}
    </Card>
  )
}
