import { Button, Card, Empty, Flex, Space, Tag, Typography, theme } from 'antd'
import { ExportOutlined, PaperClipOutlined } from '@ant-design/icons'
import type { DeviceAttachment } from '../../../api/types'
import { formatBytes } from '../../../utils/format'

const { Text } = Typography

interface AttachmentsCardProps {
  attachments: DeviceAttachment[]
}

export function AttachmentsCard({ attachments }: AttachmentsCardProps) {
  const { token } = theme.useToken()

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
        <Space orientation="vertical" size={10} style={{ width: '100%' }}>
          {attachments.map((att) => (
            <Flex
              key={att.uuid}
              justify="space-between"
              align="center"
              gap={8}
              style={{
                padding: '8px 12px',
                borderRadius: token.borderRadius,
                border: `1px solid ${token.colorBorderSecondary}`,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <Text strong ellipsis style={{ display: 'block' }}>
                  {att.filename}
                </Text>
                <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
                  {att.category} · {formatBytes(att.size_bytes)}
                </Text>
              </div>
              {att.download_url && (
                <Button
                  size="small"
                  type="link"
                  icon={<ExportOutlined />}
                  href={att.download_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  查看
                </Button>
              )}
            </Flex>
          ))}
        </Space>
      )}
    </Card>
  )
}
