import { useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Collapse,
  Descriptions,
  Empty,
  Flex,
  Modal,
  Space,
  Spin,
  Tag,
  Timeline,
  Typography,
} from 'antd'
import { EyeOutlined, HistoryOutlined } from '@ant-design/icons'
import { getInspectionDetail, getSnapshotDetail } from '../../../api/devices'
import type { InspectionDetail, SnapshotDetail, TimelineEvent } from '../../../api/types'
import { formatTime } from '../../../utils/format'

const { Text } = Typography

interface LifecycleTimelineCardProps {
  timeline: TimelineEvent[]
}

interface NamedItem {
  id?: number
  name?: string
}

function asString(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number') return String(value)
  return ''
}

function asNamedList(value: unknown): NamedItem[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is NamedItem => Boolean(item) && typeof item === 'object')
}

function getEventLabel(ev: TimelineEvent): string {
  switch (ev.kind) {
    case 'component':
      return `部件更换 (${ev.part})`
    case 'snapshot':
      return '设备快照'
    case 'inspection':
      return '质检报告'
    case 'attachment':
      return '附件上传'
    case 'erp_trace':
      return asString(ev.details?.picking_type_name) || 'ERP 追溯'
  }
}

function getEventColor(ev: TimelineEvent): string {
  switch (ev.kind) {
    case 'component':
      return 'orange'
    case 'snapshot':
      return 'blue'
    case 'inspection':
      return 'green'
    case 'attachment':
      return 'purple'
    case 'erp_trace':
      return asString(ev.details?.operation_type) === 'activation_qc' ? 'cyan' : 'geekblue'
  }
}

function getEventSubtitle(ev: TimelineEvent): string {
  if (ev.kind === 'erp_trace') {
    const locSrc = asString(ev.details?.location_name)
    const locDest = asString(ev.details?.location_dest_name)
    const route = locSrc && locDest ? `${locSrc} → ${locDest}` : locDest || locSrc
    const parts = [
      asString(ev.details?.picking_name),
      route,
      asString(ev.details?.operator_name),
    ].filter(Boolean)
    return parts.join(' · ') || ev.uuid
  }
  if (ev.kind === 'attachment') {
    return asString(ev.details?.filename) || ev.uuid
  }
  if (ev.kind === 'inspection') {
    const grade = asString(ev.details?.grade)
    return grade ? `等级 ${grade} · ${ev.uuid}` : ev.uuid
  }
  if (ev.kind === 'component') {
    const oldVal = asString(ev.details?.old_value)
    const newVal = asString(ev.details?.new_value)
    if (oldVal || newVal) return `${oldVal || '-'} → ${newVal || '-'}`
  }
  return ev.uuid
}

export function LifecycleTimelineCard({ timeline }: LifecycleTimelineCardProps) {
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [snapshotDetail, setSnapshotDetail] = useState<SnapshotDetail | null>(null)
  const [inspectionDetail, setInspectionDetail] = useState<InspectionDetail | null>(null)

  const handleOpenDetail = async (ev: TimelineEvent) => {
    setSelectedEvent(ev)
    setDetailError(null)
    setSnapshotDetail(null)
    setInspectionDetail(null)

    if (ev.kind === 'snapshot' || ev.kind === 'erp_trace') {
      setLoadingDetail(true)
      try {
        const data = await getSnapshotDetail(ev.uuid)
        setSnapshotDetail(data)
      } catch (err) {
        setDetailError(err instanceof Error ? err.message : '加载快照详情失败')
      } finally {
        setLoadingDetail(false)
      }
    } else if (ev.kind === 'inspection') {
      setLoadingDetail(true)
      try {
        const data = await getInspectionDetail(ev.uuid)
        setInspectionDetail(data)
      } catch (err) {
        setDetailError(err instanceof Error ? err.message : '加载质检详情失败')
      } finally {
        setLoadingDetail(false)
      }
    }
  }

  const handleCloseDetail = () => {
    setSelectedEvent(null)
    setDetailError(null)
    setSnapshotDetail(null)
    setInspectionDetail(null)
  }

  const renderModalContent = () => {
    if (!selectedEvent) return null

    if (loadingDetail) {
      return (
        <Flex justify="center" align="center" style={{ padding: '32px 0' }}>
          <Spin />
        </Flex>
      )
    }

    const erpPayload =
      selectedEvent.kind === 'erp_trace'
        ? { ...selectedEvent.details, ...(snapshotDetail?.payload || {}) }
        : null

    return (
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        {detailError && <Alert type="warning" showIcon title={detailError} />}

        {selectedEvent.kind === 'erp_trace' && erpPayload && (
          <Descriptions bordered size="small" column={2}>
            <Descriptions.Item label="作业类型">
              {asString(erpPayload.picking_type_name) || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="类型编码">
              {asString(erpPayload.operation_type) || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="发生时间">
              {formatTime(selectedEvent.moment)}
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              {asString(erpPayload.state) || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="调拨单号">
              {asString(erpPayload.picking_name) || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="操作人">
              {asString(erpPayload.operator_name) || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="源库位">
              {asString(erpPayload.location_name) || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="目标库位">
              {asString(erpPayload.location_dest_name) || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="参考号">
              {asString(erpPayload.reference) || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="来源单据">
              {asString(erpPayload.origin) || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="质检问题" span={2}>
              {asNamedList(erpPayload.defect_data).length > 0 ? (
                <Space size={[4, 4]} wrap>
                  {asNamedList(erpPayload.defect_data).map((d, idx) => (
                    <Tag key={d.id ?? idx} color="error">
                      {d.name || d.id}
                    </Tag>
                  ))}
                </Space>
              ) : (
                '-'
              )}
            </Descriptions.Item>
            <Descriptions.Item label="维修项" span={2}>
              {asNamedList(erpPayload.repaired_defect_data).length > 0 ? (
                <Space size={[4, 4]} wrap>
                  {asNamedList(erpPayload.repaired_defect_data).map((d, idx) => (
                    <Tag key={d.id ?? idx} color="processing">
                      {d.name || d.id}
                    </Tag>
                  ))}
                </Space>
              ) : (
                '-'
              )}
            </Descriptions.Item>
          </Descriptions>
        )}

        {selectedEvent.kind === 'snapshot' && snapshotDetail && (
          <Descriptions bordered size="small" column={2}>
            <Descriptions.Item label="事件类型">{snapshotDetail.event_type || '-'}</Descriptions.Item>
            <Descriptions.Item label="数据来源">{snapshotDetail.source || '-'}</Descriptions.Item>
            <Descriptions.Item label="采集时间">{formatTime(snapshotDetail.captured_at)}</Descriptions.Item>
            <Descriptions.Item label="激活状态">{snapshotDetail.activation_state || '-'}</Descriptions.Item>
            <Descriptions.Item label="系统版本">{snapshotDetail.product_version || '-'}</Descriptions.Item>
            <Descriptions.Item label="电池健康">
              {snapshotDetail.battery_capacity != null ? `${snapshotDetail.battery_capacity}%` : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="循环次数">
              {snapshotDetail.cycle_count != null ? snapshotDetail.cycle_count : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="安全校验">
              {[
                snapshotDetail.oem_status && `OEM: ${snapshotDetail.oem_status}`,
                snapshotDetail.mdm_status && `MDM: ${snapshotDetail.mdm_status}`,
                snapshotDetail.icloud_status && `iCloud: ${snapshotDetail.icloud_status}`,
              ]
                .filter(Boolean)
                .join(' / ') || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="主板序列号">
              <span className="font-mono">{snapshotDetail.mlb_serial_number || '-'}</span>
            </Descriptions.Item>
            <Descriptions.Item label="电池序列号">
              <span className="font-mono">{snapshotDetail.battery_serial_number || '-'}</span>
            </Descriptions.Item>
            <Descriptions.Item label="前摄序列号">
              <span className="font-mono">{snapshotDetail.front_camera_serial_number || '-'}</span>
            </Descriptions.Item>
            <Descriptions.Item label="后摄序列号">
              <span className="font-mono">{snapshotDetail.back_camera_serial_number || '-'}</span>
            </Descriptions.Item>
          </Descriptions>
        )}

        {selectedEvent.kind === 'inspection' && inspectionDetail && (
          <Descriptions bordered size="small" column={2}>
            <Descriptions.Item label="质检等级">{inspectionDetail.grade || '-'}</Descriptions.Item>
            <Descriptions.Item label="状态">{inspectionDetail.status || '-'}</Descriptions.Item>
            <Descriptions.Item label="完成时间">{formatTime(inspectionDetail.completed_at)}</Descriptions.Item>
            <Descriptions.Item label="数据来源">{inspectionDetail.source || '-'}</Descriptions.Item>
            <Descriptions.Item label="备注" span={2}>
              {inspectionDetail.remark || '无备注'}
            </Descriptions.Item>
            <Descriptions.Item label="统计" span={2}>
              <Space size={8} wrap>
                {Object.entries(inspectionDetail.counts || {}).map(([k, v]) => (
                  <Tag key={k}>
                    {k}: {v}
                  </Tag>
                ))}
              </Space>
            </Descriptions.Item>
          </Descriptions>
        )}

        {selectedEvent.kind === 'attachment' && (
          <Descriptions bordered size="small" column={2}>
            <Descriptions.Item label="文件名" span={2}>
              {asString(selectedEvent.details?.filename) || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="分类">
              {asString(selectedEvent.details?.category) || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="类型">
              {asString(selectedEvent.details?.content_type) || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="上传时间">
              {formatTime(selectedEvent.moment)}
            </Descriptions.Item>
            <Descriptions.Item label="大小 (Bytes)">
              {asString(selectedEvent.details?.size_bytes) || '-'}
            </Descriptions.Item>
          </Descriptions>
        )}

        {selectedEvent.kind === 'component' && (
          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="部件">{selectedEvent.part || '-'}</Descriptions.Item>
            <Descriptions.Item label="变更时间">{formatTime(selectedEvent.moment)}</Descriptions.Item>
            <Descriptions.Item label="原序列号">
              <span className="font-mono">{asString(selectedEvent.details?.old_value) || '-'}</span>
            </Descriptions.Item>
            <Descriptions.Item label="新序列号">
              <span className="font-mono">{asString(selectedEvent.details?.new_value) || '-'}</span>
            </Descriptions.Item>
            <Descriptions.Item label="前序快照 UUID">
              <span className="font-mono">{asString(selectedEvent.details?.previous) || '-'}</span>
            </Descriptions.Item>
          </Descriptions>
        )}

        <Collapse
          size="small"
          items={[
            {
              key: 'raw',
              label: '原始详情 JSON',
              children: (
                <pre
                  className="font-mono"
                  style={{
                    margin: 0,
                    maxHeight: 280,
                    overflow: 'auto',
                    fontSize: 12,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                  }}
                >
                  {JSON.stringify(
                    snapshotDetail?.payload ?? inspectionDetail ?? selectedEvent.details,
                    null,
                    2
                  )}
                </pre>
              ),
            },
          ]}
        />
      </Space>
    )
  }

  return (
    <>
      <Card
        size="small"
        title={
          <Space size={8}>
            <HistoryOutlined />
            <span>追溯</span>
            <Tag variant="filled">{timeline.length}</Tag>
          </Space>
        }
      >
        {timeline.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无追溯记录" />
        ) : (
          <Timeline
            items={timeline.map((ev, index) => ({
              key: `${ev.kind}-${ev.uuid}-${ev.part}-${index}`,
              color: getEventColor(ev),
              children: (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => void handleOpenDetail(ev)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      void handleOpenDetail(ev)
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <Flex justify="space-between" align="center" gap={8} wrap="wrap">
                    <Text strong>{getEventLabel(ev)}</Text>
                    <Space size={4}>
                      <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                        {formatTime(ev.moment)}
                      </Text>
                      <Button
                        type="link"
                        size="small"
                        icon={<EyeOutlined />}
                        style={{ padding: '0 2px', height: 'auto', fontSize: 11 }}
                        onClick={(e) => {
                          e.stopPropagation()
                          void handleOpenDetail(ev)
                        }}
                      >
                        详情
                      </Button>
                    </Space>
                  </Flex>
                  <Text
                    type="secondary"
                    ellipsis
                    className="font-mono"
                    style={{ fontSize: 11, display: 'block' }}
                  >
                    {getEventSubtitle(ev)}
                  </Text>
                </div>
              ),
            }))}
          />
        )}
      </Card>

      <Modal
        open={Boolean(selectedEvent)}
        onCancel={handleCloseDetail}
        footer={null}
        width={680}
        title={
          selectedEvent ? (
            <Space size={8} wrap>
              <span>{getEventLabel(selectedEvent)}</span>
              <Text type="secondary" className="font-mono" style={{ fontSize: 12, wordBreak: 'break-all' }}>
                {selectedEvent.uuid}
              </Text>
            </Space>
          ) : (
            '追溯详情'
          )
        }
      >
        {renderModalContent()}
      </Modal>
    </>
  )
}
