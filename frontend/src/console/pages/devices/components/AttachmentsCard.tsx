import { useMemo, useState } from 'react'
import { Button, Card, Empty, Flex, Image, Segmented, Space, Tag, Typography, theme } from 'antd'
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

type ClassificationFilter = 'all' | 'abnormal' | 'normal'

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

function getAttachmentClassification(att: DeviceAttachment): 'abnormal' | 'normal' | null {
  const raw = att.metadata?.classification ?? att.metadata?.label
  if (raw === 'abnormal' || raw === 'normal') return raw
  return null
}

function getAttachmentCategories(att: DeviceAttachment): string[] {
  const cats = att.metadata?.categories
  if (Array.isArray(cats)) {
    return cats.filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
  }
  const issues = att.metadata?.issues
  if (Array.isArray(issues)) {
    return issues
      .map((item) => (item && typeof item === 'object' ? (item as { name?: unknown }).name : null))
      .filter((name): name is string => typeof name === 'string' && name.trim().length > 0)
  }
  return []
}

export function AttachmentsCard({ attachments }: AttachmentsCardProps) {
  const { token } = theme.useToken()
  const [filter, setFilter] = useState<ClassificationFilter>('all')
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false)
  const [imagePreviewIndex, setImagePreviewIndex] = useState(0)
  const [modalAttachment, setModalAttachment] = useState<DeviceAttachment | null>(null)

  const counts = useMemo(() => {
    let abnormal = 0
    let normal = 0
    for (const att of attachments) {
      const cls = getAttachmentClassification(att)
      if (cls === 'abnormal') abnormal++
      else if (cls === 'normal') normal++
    }
    return { total: attachments.length, abnormal, normal }
  }, [attachments])

  const visibleAttachments = useMemo(() => {
    if (filter === 'all') return attachments
    return attachments.filter((att) => getAttachmentClassification(att) === filter)
  }, [attachments, filter])

  const imageAttachments = useMemo(
    () =>
      visibleAttachments.filter(
        (att) => att.download_url && getAttachmentMediaKind(att) === 'image'
      ),
    [visibleAttachments]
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
          {counts.abnormal > 0 && (
            <Tag color="error" variant="filled">
              异常 {counts.abnormal}
            </Tag>
          )}
        </Space>
      }
      extra={
        (counts.abnormal > 0 || counts.normal > 0) && (
          <Segmented
            size="small"
            value={filter}
            onChange={(val) => setFilter(val as ClassificationFilter)}
            options={[
              { label: `全部 (${counts.total})`, value: 'all' },
              { label: `异常 (${counts.abnormal})`, value: 'abnormal' },
              { label: `正常 (${counts.normal})`, value: 'normal' },
            ]}
          />
        )
      }
    >
      {visibleAttachments.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无附件" />
      ) : (
        <>
          <Space orientation="vertical" size={10} style={{ width: '100%' }}>
            {visibleAttachments.map((att) => {
              const kind = getAttachmentMediaKind(att)
              const isImage = kind === 'image' && Boolean(att.download_url)
              const classification = getAttachmentClassification(att)
              const categories = getAttachmentCategories(att)
              const camera = typeof att.metadata?.camera === 'string' ? att.metadata.camera : null
              const annotationStatus =
                typeof att.metadata?.annotation_status === 'string'
                  ? att.metadata.annotation_status
                  : null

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
                    border: `1px solid ${
                      classification === 'abnormal'
                        ? token.colorErrorBorder
                        : token.colorBorderSecondary
                    }`,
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
                      <Flex align="center" gap={6} wrap="wrap">
                        <Text strong ellipsis style={{ maxWidth: '100%' }}>
                          {att.filename}
                        </Text>
                        {classification === 'abnormal' && (
                          <Tag color="error" variant="filled" style={{ marginInlineEnd: 0 }}>
                            异常
                          </Tag>
                        )}
                        {classification === 'normal' && (
                          <Tag color="success" variant="filled" style={{ marginInlineEnd: 0 }}>
                            正常
                          </Tag>
                        )}
                        {camera && (
                          <Tag variant="filled" style={{ marginInlineEnd: 0 }}>
                            {camera}
                          </Tag>
                        )}
                        {annotationStatus === 'unannotated' && classification === 'abnormal' && (
                          <Tag color="warning" variant="filled" style={{ marginInlineEnd: 0 }}>
                            待标注
                          </Tag>
                        )}
                      </Flex>
                      {categories.length > 0 && (
                        <Flex gap={4} wrap="wrap" style={{ marginTop: 4 }}>
                          {categories.map((cat) => (
                            <Tag key={cat} color="volcano" style={{ marginInlineEnd: 0, fontSize: 11 }}>
                              {cat}
                            </Tag>
                          ))}
                        </Flex>
                      )}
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
