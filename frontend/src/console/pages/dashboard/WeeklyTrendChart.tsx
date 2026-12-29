import { useMemo, useState } from 'react'
import { Empty, Flex, Grid, Segmented, Skeleton, Table, Typography, theme } from 'antd'
import { BarChartOutlined, TableOutlined } from '@ant-design/icons'
import type { DailyTrendPoint } from '../../api/types'

const { Text } = Typography

interface WeeklyTrendChartProps {
  data: DailyTrendPoint[]
  selectedDate?: string
  onSelectDate?: (date: string) => void
  loading: boolean
}

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function formatDayMeta(dateStr: string, isToday: boolean) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, (m || 1) - 1, d || 1)
  const mmdd = `${String(m || 1).padStart(2, '0')}/${String(d || 1).padStart(2, '0')}`
  const weekday = isToday ? '今天' : WEEKDAYS[dt.getDay()] ?? ''
  return { mmdd, weekday }
}

function niceMax(rawMax: number): number {
  if (rawMax <= 4) return 4
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)))
  const normalized = rawMax / magnitude
  let nice: number
  if (normalized <= 1.2) nice = 1.2
  else if (normalized <= 1.5) nice = 1.5
  else if (normalized <= 2) nice = 2
  else if (normalized <= 2.5) nice = 2.5
  else if (normalized <= 3) nice = 3
  else if (normalized <= 4) nice = 4
  else if (normalized <= 5) nice = 5
  else if (normalized <= 6) nice = 6
  else if (normalized <= 8) nice = 8
  else nice = 10
  return Math.ceil(nice * magnitude)
}

export function WeeklyTrendChart({
  data,
  selectedDate,
  onSelectDate,
  loading,
}: WeeklyTrendChartProps) {
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.sm
  const isDark = token.colorBgLayout === '#000000'

  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart')
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const activationColor = token.colorPrimary
  const inspectionColor = isDark ? '#30D158' : '#28A745'

  const selectedIndex = useMemo(() => {
    if (data.length === 0) return -1
    if (selectedDate) {
      const idx = data.findIndex((p) => p.date === selectedDate)
      if (idx >= 0) return idx
    }
    return data.length - 1
  }, [data, selectedDate])

  const selectedPoint = selectedIndex >= 0 ? data[selectedIndex] : null

  const { maxVal, ticks } = useMemo(() => {
    const raw = data.reduce((acc, p) => Math.max(acc, p.activations, p.inspections), 0)
    const ceiling = niceMax(raw)
    return {
      maxVal: ceiling,
      ticks: [ceiling, Math.round(ceiling * 0.75), Math.round(ceiling * 0.5), Math.round(ceiling * 0.25), 0],
    }
  }, [data])

  const selectedMeta = selectedPoint
    ? formatDayMeta(selectedPoint.date, selectedIndex === data.length - 1)
    : null

  return (
    <div
      className="console-table-shell"
      style={{
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        borderRadius: token.borderRadiusLG,
        padding: isMobile ? '14px 14px 16px' : '18px 20px 20px',
      }}
    >
      {/* Header row */}
      <Flex justify="space-between" align="flex-start" wrap="wrap" gap={12} style={{ marginBottom: 14 }}>
        <div>
          <Text strong style={{ fontSize: 15, display: 'block', lineHeight: 1.35 }}>
            近 7 日激活与质检趋势
          </Text>
          <Flex align="center" gap={14} wrap="wrap" style={{ marginTop: 4 }}>
            <Flex align="center" gap={6}>
              <span
                aria-hidden="true"
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 2,
                  background: activationColor,
                  display: 'inline-block',
                }}
              />
              <Text type="secondary" style={{ fontSize: 12 }}>
                激活设备数
              </Text>
            </Flex>
            <Flex align="center" gap={6}>
              <span
                aria-hidden="true"
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 2,
                  background: inspectionColor,
                  display: 'inline-block',
                }}
              />
              <Text type="secondary" style={{ fontSize: 12 }}>
                质检设备数
              </Text>
            </Flex>
            {!isMobile && (
              <Text type="secondary" style={{ fontSize: 12, opacity: 0.72 }}>
                · 点击日期查看下方机型统计
              </Text>
            )}
          </Flex>
        </div>

        <Flex align="center" gap={10} wrap="wrap">
          {selectedPoint && selectedMeta && (
            <Flex
              align="center"
              gap={10}
              wrap="wrap"
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                background: token.colorFillTertiary,
                border: `1px solid ${token.colorBorderSecondary}`,
                fontSize: 12,
              }}
            >
              <Text strong className="font-mono" style={{ fontSize: 12 }}>
                {selectedMeta.mmdd} ({selectedMeta.weekday})
              </Text>
              <Text style={{ fontSize: 12, color: activationColor }}>
                激活 <strong className="font-mono">{selectedPoint.activations.toLocaleString()}</strong>
              </Text>
              <Text style={{ fontSize: 12, color: inspectionColor }}>
                质检 <strong className="font-mono">{selectedPoint.inspections.toLocaleString()}</strong>
              </Text>
            </Flex>
          )}

          <Segmented
            size="small"
            aria-label="切换趋势图或明细表"
            value={viewMode}
            onChange={(val) => setViewMode(val as 'chart' | 'table')}
            options={[
              { value: 'chart', icon: <BarChartOutlined />, label: isMobile ? undefined : '图表' },
              { value: 'table', icon: <TableOutlined />, label: isMobile ? undefined : '明细' },
            ]}
          />
        </Flex>
      </Flex>

      {loading && data.length === 0 ? (
        <Skeleton active paragraph={{ rows: 5 }} />
      ) : data.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无近 7 日统计数据" />
      ) : viewMode === 'table' ? (
        <Table<DailyTrendPoint>
          rowKey="date"
          size="small"
          pagination={false}
          dataSource={[...data].reverse()}
          onRow={(row) => {
            const isSelected = row.date === selectedPoint?.date
            return {
              onClick: () => onSelectDate?.(row.date),
              style: {
                cursor: 'pointer',
                background: isSelected
                  ? isDark
                    ? 'rgba(10, 132, 255, 0.14)'
                    : 'rgba(0, 113, 227, 0.06)'
                  : undefined,
              },
            }
          }}
          columns={[
            {
              title: '日期',
              dataIndex: 'date',
              key: 'date',
              render: (d: string) => {
                const isToday = d === data[data.length - 1]?.date
                const isSelected = d === selectedPoint?.date
                const meta = formatDayMeta(d, isToday)
                return (
                  <Text
                    className="font-mono"
                    strong={isSelected || isToday}
                    style={{
                      fontSize: 13,
                      color: isSelected ? token.colorPrimary : undefined,
                    }}
                  >
                    {d} <Text type="secondary" style={{ fontSize: 12 }}>({meta.weekday})</Text>
                  </Text>
                )
              },
            },
            {
              title: '激活数',
              dataIndex: 'activations',
              key: 'activations',
              align: 'right',
              render: (v: number) => (
                <Text strong className="font-mono" style={{ color: activationColor }}>
                  {v.toLocaleString()}
                </Text>
              ),
            },
            {
              title: '质检数',
              dataIndex: 'inspections',
              key: 'inspections',
              align: 'right',
              render: (v: number) => (
                <Text strong className="font-mono" style={{ color: inspectionColor }}>
                  {v.toLocaleString()}
                </Text>
              ),
            },
            {
              title: '质检率',
              key: 'rate',
              align: 'right',
              render: (_, row) => {
                if (row.activations <= 0) return <Text type="secondary">-</Text>
                const pct = Math.round((row.inspections / row.activations) * 100)
                return (
                  <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
                    {pct}%
                  </Text>
                )
              },
            },
          ]}
        />
      ) : (
        <div
          role="img"
          aria-label="近 7 日激活与质检分组柱状图"
          style={{ width: '100%', userSelect: 'none' }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '28px 1fr' : '38px 1fr',
              gap: isMobile ? 6 : 10,
              alignItems: 'stretch',
            }}
          >
            {/* Y-axis ticks */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: isMobile ? 180 : 220,
                paddingBottom: 2,
                textAlign: 'right',
              }}
            >
              {ticks.map((tick, idx) => (
                <Text
                  key={`${tick}-${idx}`}
                  type="secondary"
                  className="font-mono"
                  style={{ fontSize: 11, lineHeight: 1 }}
                >
                  {tick}
                </Text>
              ))}
            </div>

            {/* Plot area + X-axis */}
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  position: 'relative',
                  height: isMobile ? 180 : 220,
                  display: 'grid',
                  gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
                  gap: isMobile ? 4 : 10,
                  alignItems: 'end',
                }}
              >
                {/* Horizontal gridlines */}
                {ticks.map((tick, idx) => (
                  <div
                    key={`grid-${tick}-${idx}`}
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: `${(idx / (ticks.length - 1)) * 100}%`,
                      borderTop:
                        idx === ticks.length - 1
                          ? `1px solid ${token.colorBorder}`
                          : `1px dashed ${token.colorBorderSecondary}`,
                      pointerEvents: 'none',
                    }}
                  />
                ))}

                {data.map((point, idx) => {
                  const isSelected = idx === selectedIndex
                  const isHovered = idx === hoveredIndex
                  const actPct = maxVal > 0 ? (point.activations / maxVal) * 100 : 0
                  const inspPct = maxVal > 0 ? (point.inspections / maxVal) * 100 : 0
                  const meta = formatDayMeta(point.date, idx === data.length - 1)

                  return (
                    <button
                      key={point.date}
                      type="button"
                      aria-label={`${meta.mmdd} ${meta.weekday}：激活 ${point.activations} 台，质检 ${point.inspections} 台，点击查看当日机型统计`}
                      aria-pressed={isSelected}
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex((cur) => (cur === idx ? null : cur))}
                      onClick={() => onSelectDate?.(point.date)}
                      style={{
                        position: 'relative',
                        zIndex: 1,
                        height: '100%',
                        padding: isMobile ? '14px 2px 0' : '18px 6px 0',
                        margin: 0,
                        border: isSelected
                          ? `1px solid ${isDark ? 'rgba(10, 132, 255, 0.36)' : 'rgba(0, 113, 227, 0.24)'}`
                          : '1px solid transparent',
                        borderRadius: 10,
                        background: isSelected
                          ? isDark
                            ? 'rgba(10, 132, 255, 0.12)'
                            : 'rgba(0, 113, 227, 0.065)'
                          : isHovered
                            ? token.colorFillQuaternary
                            : 'transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                        gap: isMobile ? 3 : 6,
                        transition: 'background-color 150ms ease, border-color 150ms ease',
                        outline: 'none',
                      }}
                    >
                      {/* Activation Bar */}
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'flex-end',
                          height: '100%',
                          flex: '0 1 20px',
                          maxWidth: isMobile ? 14 : 22,
                          minWidth: isMobile ? 8 : 12,
                        }}
                      >
                        {!isMobile && point.activations > 0 && (
                          <span
                            className="font-mono"
                            style={{
                              fontSize: 10,
                              lineHeight: 1.2,
                              marginBottom: 3,
                              color: isSelected ? activationColor : token.colorTextTertiary,
                              fontWeight: isSelected ? 600 : 500,
                            }}
                          >
                            {point.activations}
                          </span>
                        )}
                        <div
                          style={{
                            width: '100%',
                            height: point.activations > 0 ? `${Math.max(actPct, 3)}%` : '2px',
                            borderRadius: '5px 5px 2px 2px',
                            background: activationColor,
                            opacity: point.activations > 0 ? (isSelected ? 1 : 0.82) : 0.2,
                            transition: 'height 260ms ease, opacity 150ms ease',
                          }}
                        />
                      </div>

                      {/* Inspection Bar */}
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'flex-end',
                          height: '100%',
                          flex: '0 1 20px',
                          maxWidth: isMobile ? 14 : 22,
                          minWidth: isMobile ? 8 : 12,
                        }}
                      >
                        {!isMobile && point.inspections > 0 && (
                          <span
                            className="font-mono"
                            style={{
                              fontSize: 10,
                              lineHeight: 1.2,
                              marginBottom: 3,
                              color: isSelected ? inspectionColor : token.colorTextTertiary,
                              fontWeight: isSelected ? 600 : 500,
                            }}
                          >
                            {point.inspections}
                          </span>
                        )}
                        <div
                          style={{
                            width: '100%',
                            height: point.inspections > 0 ? `${Math.max(inspPct, 3)}%` : '2px',
                            borderRadius: '5px 5px 2px 2px',
                            background: inspectionColor,
                            opacity: point.inspections > 0 ? (isSelected ? 1 : 0.82) : 0.2,
                            transition: 'height 260ms ease, opacity 150ms ease',
                          }}
                        />
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* X-axis labels */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
                  gap: isMobile ? 4 : 10,
                  marginTop: 8,
                }}
              >
                {data.map((point, idx) => {
                  const isToday = idx === data.length - 1
                  const isSelected = idx === selectedIndex
                  const meta = formatDayMeta(point.date, isToday)
                  return (
                    <div
                      key={`x-${point.date}`}
                      style={{ textAlign: 'center', cursor: 'pointer' }}
                      onClick={() => onSelectDate?.(point.date)}
                    >
                      <div
                        className="font-mono"
                        style={{
                          fontSize: isMobile ? 10 : 12,
                          fontWeight: isSelected || isToday ? 600 : 400,
                          color: isSelected
                            ? token.colorPrimary
                            : isToday
                              ? token.colorText
                              : token.colorTextSecondary,
                          lineHeight: 1.3,
                        }}
                      >
                        {meta.mmdd}
                      </div>
                      <div
                        style={{
                          fontSize: isMobile ? 10 : 11,
                          color: isToday ? token.colorPrimary : token.colorTextTertiary,
                          fontWeight: isToday ? 500 : 400,
                          lineHeight: 1.3,
                        }}
                      >
                        {meta.weekday}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
