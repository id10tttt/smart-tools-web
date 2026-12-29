import { useCallback, useEffect, useMemo, useState } from 'react'
import { Alert, Button, Col, Flex, Grid, Row, Skeleton, Typography, theme } from 'antd'
import {
  CalendarOutlined,
  FileDoneOutlined,
  ReloadOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { isUnauthorizedError } from '../../api/client'
import { getDeviceStats } from '../../api/devices'
import type { DeviceDailyStats } from '../../api/types'
import { TodaySkuBreakdownCard } from './TodaySkuBreakdownCard'
import { WeeklyTrendChart } from './WeeklyTrendChart'

const { Title, Text } = Typography

function formatDeltaText(today: number, yesterday: number): { text: string; tone: 'up' | 'down' | 'flat' } {
  const diff = today - yesterday
  if (diff === 0) return { text: `较昨日持平 (${yesterday})`, tone: 'flat' }
  if (diff > 0) return { text: `较昨日 +${diff.toLocaleString()}`, tone: 'up' }
  return { text: `较昨日 ${diff.toLocaleString()}`, tone: 'down' }
}

export function DashboardPage() {
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.sm
  const isDark = token.colorBgLayout === '#000000'

  const [stats, setStats] = useState<DeviceDailyStats | null>(null)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadStats = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getDeviceStats()
      setStats(data)
    } catch (err) {
      if (isUnauthorizedError(err)) return
      setError(err instanceof Error ? err.message : '加载 Dashboard 数据失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadStats()
  }, [loadStats])

  const dailyTrend = stats?.daily_trend ?? []
  const todayDate = stats?.date ?? dailyTrend[dailyTrend.length - 1]?.date
  const effectiveSelectedDate = useMemo(() => {
    if (selectedDate && dailyTrend.some((d) => d.date === selectedDate)) {
      return selectedDate
    }
    return todayDate
  }, [dailyTrend, selectedDate, todayDate])

  const isSelectedToday = !effectiveSelectedDate || effectiveSelectedDate === todayDate
  const selectedTrendPoint = useMemo(
    () => dailyTrend.find((d) => d.date === effectiveSelectedDate) ?? null,
    [dailyTrend, effectiveSelectedDate]
  )
  const selectedBreakdownItems = useMemo(() => {
    if (!effectiveSelectedDate) return stats?.today_by_sku ?? []
    if (stats?.daily_breakdown && effectiveSelectedDate in stats.daily_breakdown) {
      return stats.daily_breakdown[effectiveSelectedDate] ?? []
    }
    return isSelectedToday ? (stats?.today_by_sku ?? []) : []
  }, [effectiveSelectedDate, isSelectedToday, stats])

  const weeklyTotals = useMemo(() => {
    const activations = dailyTrend.reduce((sum, d) => sum + d.activations, 0)
    const inspections = dailyTrend.reduce((sum, d) => sum + d.inspections, 0)
    const days = dailyTrend.length || 7
    return {
      activations,
      inspections,
      avgActivations: Math.round((activations / days) * 10) / 10,
      avgInspections: Math.round((inspections / days) * 10) / 10,
    }
  }, [dailyTrend])

  const kpiCards = [
    {
      key: 'today_activations',
      label: '今日激活数',
      value: stats?.today_activations,
      sub:
        stats !== null
          ? formatDeltaText(stats.today_activations, stats.yesterday_activations).text
          : '',
      icon: <ThunderboltOutlined />,
      accent: token.colorPrimary,
      bg: isDark ? 'rgba(10, 132, 255, 0.14)' : 'rgba(0, 113, 227, 0.08)',
    },
    {
      key: 'today_inspections',
      label: '今日质检数',
      value: stats?.today_inspections,
      sub:
        stats !== null
          ? formatDeltaText(stats.today_inspections, stats.yesterday_inspections).text
          : '',
      icon: <FileDoneOutlined />,
      accent: isDark ? '#30D158' : '#1D7A36',
      bg: isDark ? 'rgba(48, 209, 88, 0.14)' : 'rgba(52, 199, 89, 0.10)',
    },
    {
      key: 'week_activations',
      label: '近 7 日激活',
      value: stats !== null ? weeklyTotals.activations : undefined,
      sub: stats !== null ? `日均 ${weeklyTotals.avgActivations.toLocaleString()} 台` : '',
      icon: <CalendarOutlined />,
      accent: token.colorText,
      bg: token.colorFillTertiary,
    },
    {
      key: 'week_inspections',
      label: '近 7 日质检',
      value: stats !== null ? weeklyTotals.inspections : undefined,
      sub: stats !== null ? `日均 ${weeklyTotals.avgInspections.toLocaleString()} 台` : '',
      icon: <FileDoneOutlined />,
      accent: token.colorText,
      bg: token.colorFillTertiary,
    },
  ]

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: isMobile ? 12 : 16,
        width: '100%',
      }}
    >
      {/* Page Title Row */}
      <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
        <div>
          <Title level={4} style={{ margin: 0, lineHeight: 1.3, letterSpacing: '-0.02em' }}>
            Dashboard
          </Title>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {stats?.date ? `统计日期 ${stats.date} · 北京时间 (UTC+8)` : '按北京时间自然日统计激活与质检趋势'}
          </Text>
        </div>

        <Button
          icon={<ReloadOutlined />}
          loading={loading}
          onClick={() => void loadStats()}
        >
          刷新
        </Button>
      </Flex>

      {error && <Alert type="error" showIcon title={error} />}

      {/* 4 KPI Summary Cards */}
      <Row gutter={[isMobile ? 10 : 14, isMobile ? 10 : 14]}>
        {kpiCards.map((item) => (
          <Col key={item.key} xs={12} lg={6}>
            <div
              className="console-table-shell"
              style={{
                background: token.colorBgContainer,
                border: `1px solid ${token.colorBorderSecondary}`,
                borderRadius: token.borderRadiusLG,
                padding: isMobile ? '12px 12px' : '14px 16px',
                height: '100%',
              }}
            >
              <Flex align="flex-start" justify="space-between" gap={8}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <Text
                    type="secondary"
                    style={{ fontSize: 12, display: 'block', lineHeight: 1.4 }}
                  >
                    {item.label}
                  </Text>
                  <div style={{ marginTop: 4, minHeight: 32 }}>
                    {loading && stats === null ? (
                      <Skeleton.Input active size="small" style={{ width: 64, height: 26 }} />
                    ) : (
                      <Text
                        strong
                        className="font-mono"
                        style={{
                          fontSize: isMobile ? 22 : 26,
                          lineHeight: 1.2,
                          letterSpacing: '-0.025em',
                          color: item.accent,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {item.value !== undefined ? item.value.toLocaleString() : '-'}
                      </Text>
                    )}
                  </div>
                  {item.sub && (
                    <Text
                      type="secondary"
                      className="font-mono"
                      style={{
                        fontSize: 11,
                        display: 'block',
                        marginTop: 4,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.sub}
                    </Text>
                  )}
                </div>

                {!isMobile && (
                  <div
                    aria-hidden="true"
                    style={{
                      width: 36,
                      height: 36,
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
                )}
              </Flex>
            </div>
          </Col>
        ))}
      </Row>

      {/* 7-Day Daily Trend */}
      <WeeklyTrendChart
        data={dailyTrend}
        selectedDate={effectiveSelectedDate}
        onSelectDate={setSelectedDate}
        loading={loading}
      />

      {/* Selected Day Spec Breakdown (Model / Storage / Color) */}
      <TodaySkuBreakdownCard
        items={selectedBreakdownItems}
        totalActivations={
          selectedTrendPoint?.activations ?? (isSelectedToday ? (stats?.today_activations ?? 0) : 0)
        }
        totalInspections={
          selectedTrendPoint?.inspections ?? (isSelectedToday ? (stats?.today_inspections ?? 0) : 0)
        }
        dateLabel={effectiveSelectedDate}
        isToday={isSelectedToday}
        loading={loading}
      />
    </div>
  )
}
