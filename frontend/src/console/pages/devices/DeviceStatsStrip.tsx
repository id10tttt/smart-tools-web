import { Col, Flex, Row, Skeleton, Typography, theme } from 'antd'
import {
  FileDoneOutlined,
  HistoryOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import type { DeviceDailyStats } from '../../api/types'

const { Text } = Typography

interface DeviceStatsStripProps {
  stats: DeviceDailyStats | null
  loading: boolean
}

export function DeviceStatsStrip({ stats, loading }: DeviceStatsStripProps) {
  const { token } = theme.useToken()
  const isDark = token.colorBgLayout === '#000000'

  const items = [
    {
      key: 'today_activations',
      label: '今日激活数',
      value: stats?.today_activations,
      icon: <ThunderboltOutlined />,
      accent: token.colorPrimary,
      bg: isDark ? 'rgba(10, 132, 255, 0.14)' : 'rgba(22, 119, 255, 0.08)',
    },
    {
      key: 'today_inspections',
      label: '今日质检数',
      value: stats?.today_inspections,
      icon: <FileDoneOutlined />,
      accent: isDark ? '#30D158' : '#1D7A36',
      bg: isDark ? 'rgba(48, 209, 88, 0.14)' : 'rgba(52, 199, 89, 0.1)',
    },
    {
      key: 'yesterday_activations',
      label: '昨日激活数',
      value: stats?.yesterday_activations,
      icon: <HistoryOutlined />,
      accent: token.colorTextSecondary,
      bg: token.colorFillTertiary,
    },
    {
      key: 'yesterday_inspections',
      label: '昨日质检数',
      value: stats?.yesterday_inspections,
      icon: <FileDoneOutlined />,
      accent: token.colorTextSecondary,
      bg: token.colorFillTertiary,
    },
  ]

  return (
    <div style={{ flexShrink: 0 }}>
      <Row gutter={[10, 10]}>
        {items.map((item) => (
          <Col key={item.key} xs={12} sm={12} md={6}>
            <div
              className="console-table-shell"
              style={{
                background: token.colorBgContainer,
                border: `1px solid ${token.colorBorderSecondary}`,
                borderRadius: token.borderRadiusLG,
                padding: '10px 14px',
              }}
            >
              <Flex align="center" justify="space-between" gap={10}>
                <div style={{ minWidth: 0 }}>
                  <Text
                    type="secondary"
                    style={{ fontSize: 12, display: 'block', lineHeight: 1.4 }}
                  >
                    {item.label}
                  </Text>
                  <div style={{ marginTop: 2, minHeight: 28 }}>
                    {loading && stats === null ? (
                      <Skeleton.Input active size="small" style={{ width: 56, height: 22 }} />
                    ) : (
                      <Text
                        strong
                        className="font-mono"
                        style={{
                          fontSize: 22,
                          lineHeight: 1.25,
                          letterSpacing: '-0.02em',
                          color: item.accent,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {item.value !== undefined ? item.value.toLocaleString() : '-'}
                      </Text>
                    )}
                  </div>
                </div>
                <div
                  aria-hidden="true"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    background: item.bg,
                    color: item.accent,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 16,
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>
              </Flex>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  )
}
