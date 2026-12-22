import { Card, Empty, Flex, Space, Tag, Timeline, Typography } from 'antd'
import { HistoryOutlined } from '@ant-design/icons'
import type { TimelineEvent } from '../../../api/types'
import { formatTime } from '../../../utils/format'

const { Text } = Typography

interface LifecycleTimelineCardProps {
  timeline: TimelineEvent[]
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
  }
}

function getEventColor(kind: TimelineEvent['kind']): string {
  switch (kind) {
    case 'component':
      return 'orange'
    case 'snapshot':
      return 'blue'
    case 'inspection':
      return 'green'
    case 'attachment':
      return 'purple'
  }
}

export function LifecycleTimelineCard({ timeline }: LifecycleTimelineCardProps) {
  return (
    <Card
      size="small"
      title={
        <Space size={8}>
          <HistoryOutlined />
          <span>生命周期</span>
          <Tag variant="filled">{timeline.length}</Tag>
        </Space>
      }
    >
      {timeline.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无记录" />
      ) : (
        <Timeline
          items={timeline.map((ev) => ({
            color: getEventColor(ev.kind),
            children: (
              <div>
                <Flex justify="space-between" gap={8} wrap="wrap">
                  <Text strong>{getEventLabel(ev)}</Text>
                  <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                    {formatTime(ev.moment)}
                  </Text>
                </Flex>
                <Text
                  type="secondary"
                  ellipsis
                  className="font-mono"
                  style={{ fontSize: 11, display: 'block' }}
                >
                  {ev.uuid}
                </Text>
              </div>
            ),
          }))}
        />
      )}
    </Card>
  )
}
