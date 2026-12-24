import { useMemo, useState } from 'react'
import { Button, Card, Empty, Flex, Image, Segmented, Space, Tag, Typography, theme } from 'antd'
import {
  EyeOutlined,
  FileOutlined,
  FilePdfOutlined,
  PaperClipOutlined,
  PlayCircleOutlined,
  SafetyCertificateOutlined,
  SoundOutlined,
} from '@ant-design/icons'
import type { DeviceAttachment } from '../../../api/types'
import { formatBytes } from '../../../utils/format'
import { AttachmentPreviewModal } from './AttachmentPreviewModal'
import {
  getAttachmentMediaKind,
  getHighlightGifMeta,
  isHighlightGifAttachment,
  type AttachmentMediaKind,
} from './attachmentPreviewUtils'

const { Text } = Typography

type ClassificationFilter = 'all' | 'highlight' | 'abnormal' | 'normal'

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
    let highlight = 0
    let abnormal = 0
    let normal = 0
    for (const att of attachments) {
      if (isHighlightGifAttachment(att)) {
        highlight++
        continue
      }
      const cls = getAttachmentClassification(att)
      if (cls === 'abnormal') abnormal++
      else if (cls === 'normal') normal++
    }
    return { total: attachments.length, highlight, abnormal, normal }
  }, [attachments])

  const visibleAttachments = useMemo(() => {
    if (filter === 'all') {
      // 全部视图下将质检缩时 GIF 置顶展示，方便审核员第一时间查看完整过程回顾
      return [...attachments].sort((a, b) => {
        const aHighlight = isHighlightGifAttachment(a) ? 0 : 1
        const bHighlight = isHighlightGifAttachment(b) ? 0 : 1
        return aHighlight - bHighlight
      })
    }
    if (filter === 'highlight') {
      return attachments.filter((att) => isHighlightGifAttachment(att))
    }
    return attachments.filter(
      (att) => !isHighlightGifAttachment(att) && getAttachmentClassification(att) === filter
    )
  }, [attachments, filter])

  const imageAttachments = useMemo(
    () =>
      visibleAttachments.filter(
        (att) =>
          att.download_url &&
          !isHighlightGifAttachment(att) &&
          getAttachmentMediaKind(att) === 'image'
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
    if (isHighlightGifAttachment(att)) {
      setModalAttachment(att)
      return
    }
    const imgIdx = imageIndexByUuid.get(att.uuid)
    if (imgIdx !== undefined) {
      setImagePreviewIndex(imgIdx)
      setImagePreviewOpen(true)
      return
    }
    setModalAttachment(att)
  }

  const filterOptions = useMemo(() => {
    const options: { label: string; value: ClassificationFilter }[] = [
      { label: `全部 (${counts.total})`, value: 'all' },
    ]
    if (counts.highlight > 0) {
      options.push({ label: `缩时 (${counts.highlight})`, value: 'highlight' })
    }
    if (counts.abnormal > 0 || counts.normal > 0) {
      options.push(
        { label: `异常 (${counts.abnormal})`, value: 'abnormal' },
        { label: `正常 (${counts.normal})`, value: 'normal' }
      )
    }
    return options
  }, [counts])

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
        filterOptions.length > 1 && (
          <Segmented
            size="small"
            value={filter}
            onChange={(val) => setFilter(val as ClassificationFilter)}
            options={filterOptions}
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
              if (isHighlightGifAttachment(att)) {
                const meta = getHighlightGifMeta(att)
                const metrics = [
                  meta.durationSec !== null ? `${meta.durationSec}s` : null,
                  meta.frameCount !== null ? `${meta.frameCount} 帧` : null,
                  meta.completedSteps !== null ? `${meta.completedSteps} 项` : null,
                  formatBytes(att.size_bytes),
                ].filter((item): item is string => Boolean(item))

                return (
                  <Flex
                    key={att.uuid}
                    justify="space-between"
                    align="center"
                    gap={12}
                    onClick={() => handlePreview(att)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: token.borderRadiusLG,
                      border: '1px solid rgba(236, 145, 27, 0.28)',
                      background:
                        'linear-gradient(135deg, rgba(236, 145, 27, 0.06) 0%, rgba(236, 145, 27, 0.015) 100%)',
                      cursor: att.download_url ? 'pointer' : 'default',
                    }}
                  >
                    <Flex align="center" gap={12} style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          position: 'relative',
                          width: 44,
                          height: 74,
                          borderRadius: 8,
                          overflow: 'hidden',
                          background: '#0f172a',
                          border: '1px solid rgba(236, 145, 27, 0.3)',
                          flexShrink: 0,
                        }}
                      >
                        {att.download_url ? (
                          <img
                            src={att.download_url}
                            alt="质检过程缩时回顾"
                            loading="lazy"
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                          />
                        ) : (
                          <Flex
                            align="center"
                            justify="center"
                            style={{ width: '100%', height: '100%', color: '#fff' }}
                          >
                            <PlayCircleOutlined style={{ fontSize: 18 }} />
                          </Flex>
                        )}
                        <span
                          style={{
                            position: 'absolute',
                            left: 3,
                            bottom: 3,
                            padding: '0 4px',
                            fontSize: 9,
                            fontWeight: 700,
                            lineHeight: '14px',
                            borderRadius: 4,
                            background: 'rgba(15, 23, 42, 0.78)',
                            color: '#fff',
                            letterSpacing: '0.03em',
                          }}
                        >
                          GIF
                        </span>
                      </div>

                      <div style={{ minWidth: 0, flex: 1 }}>
                        <Flex align="center" gap={6} wrap="wrap">
                          <Text strong>质检过程缩时回顾</Text>
                          <Tag color="orange" variant="filled" style={{ marginInlineEnd: 0 }}>
                            GIF 缩时
                          </Tag>
                          {meta.maskedFaces !== null && meta.maskedFaces > 0 && (
                            <Tag
                              color="success"
                              variant="filled"
                              icon={<SafetyCertificateOutlined />}
                              style={{ marginInlineEnd: 0 }}
                            >
                              人脸已打码 ({meta.maskedFaces})
                            </Tag>
                          )}
                        </Flex>
                        <Text
                          type="secondary"
                          className="font-mono"
                          style={{ fontSize: 12, display: 'block', marginTop: 4 }}
                        >
                          {metrics.join(' · ')}
                        </Text>
                      </div>
                    </Flex>

                    {att.download_url && (
                      <Button
                        size="small"
                        type="primary"
                        ghost
                        icon={<PlayCircleOutlined />}
                        onClick={(e) => {
                          e.stopPropagation()
                          handlePreview(att)
                        }}
                      >
                        播放回顾
                      </Button>
                    )}
                  </Flex>
                )
              }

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
