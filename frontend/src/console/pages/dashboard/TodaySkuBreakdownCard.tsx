import { useMemo, useState } from 'react'
import { Empty, Flex, Grid, Input, Segmented, Skeleton, Table, Tag, Typography, theme, type TableColumnsType } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import type { DailySpecStat } from '../../api/types'
import { resolveSpecGroup } from '../../utils/deviceDisplay'

const { Text } = Typography

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function formatSelectedTitle(dateLabel?: string, isToday?: boolean): string {
  if (isToday || !dateLabel) return '今日机型规格激活与质检统计'
  const [y, m, d] = dateLabel.split('-').map(Number)
  if (!y || !m || !d) return `${dateLabel} 机型规格激活与质检统计`
  const dt = new Date(y, m - 1, d)
  const mmdd = `${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`
  const weekday = WEEKDAYS[dt.getDay()] ?? ''
  return `${mmdd}${weekday ? ` (${weekday})` : ''} 机型规格激活与质检统计`
}

interface TodaySkuBreakdownCardProps {
  items: DailySpecStat[]
  totalActivations: number
  totalInspections: number
  dateLabel?: string
  isToday?: boolean
  loading: boolean
}

interface AggregatedSpecRow {
  groupKey: string
  specLabel: string
  modelName: string
  storageLabel: string | null
  colorLabel: string | null
  activations: number
  inspections: number
  searchText: string
}

type SortKey = 'total' | 'activations' | 'inspections'

export function TodaySkuBreakdownCard({
  items,
  totalActivations,
  totalInspections,
  dateLabel,
  isToday = true,
  loading,
}: TodaySkuBreakdownCardProps) {
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.md
  const isDark = token.colorBgLayout === '#000000'

  const [sortBy, setSortBy] = useState<SortKey>('total')
  const [keyword, setKeyword] = useState('')

  const activationColor = token.colorPrimary
  const inspectionColor = isDark ? '#30D158' : '#28A745'

  const aggregatedItems = useMemo<AggregatedSpecRow[]>(() => {
    const merged = new Map<string, AggregatedSpecRow & { extraKeywords: Set<string> }>()
    for (const item of items) {
      const resolved = resolveSpecGroup(item)
      const existing = merged.get(resolved.groupKey)
      if (!existing) {
        const extraKeywords = new Set<string>()
        if (resolved.colorLabelZh) extraKeywords.add(resolved.colorLabelZh)
        if (item.product_type) extraKeywords.add(item.product_type)
        if (item.sku) extraKeywords.add(item.sku)
        merged.set(resolved.groupKey, {
          groupKey: resolved.groupKey,
          specLabel: resolved.specLabel,
          modelName: resolved.modelName,
          storageLabel: resolved.storageLabel,
          colorLabel: resolved.colorLabel,
          activations: item.activations,
          inspections: item.inspections,
          searchText: '',
          extraKeywords,
        })
      } else {
        existing.activations += item.activations
        existing.inspections += item.inspections
        if (resolved.colorLabelZh) existing.extraKeywords.add(resolved.colorLabelZh)
        if (item.product_type) existing.extraKeywords.add(item.product_type)
        if (item.sku) existing.extraKeywords.add(item.sku)
      }
    }

    return Array.from(merged.values()).map(({ extraKeywords, ...row }) => ({
      ...row,
      searchText: [
        row.specLabel,
        row.modelName,
        row.storageLabel,
        row.colorLabel,
        ...Array.from(extraKeywords),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase(),
    }))
  }, [items])

  const filteredAndSorted = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    const filtered = q
      ? aggregatedItems.filter((item) => item.searchText.includes(q))
      : aggregatedItems

    return [...filtered].sort((a, b) => {
      if (sortBy === 'activations') {
        return b.activations - a.activations || b.inspections - a.inspections || a.specLabel.localeCompare(b.specLabel)
      }
      if (sortBy === 'inspections') {
        return b.inspections - a.inspections || b.activations - a.activations || a.specLabel.localeCompare(b.specLabel)
      }
      return (
        b.activations + b.inspections - (a.activations + a.inspections) ||
        b.activations - a.activations ||
        a.specLabel.localeCompare(b.specLabel)
      )
    })
  }, [aggregatedItems, keyword, sortBy])

  const maxMetric = useMemo(
    () => aggregatedItems.reduce((acc, item) => Math.max(acc, item.activations, item.inspections), 1),
    [aggregatedItems]
  )

  const activationColTitle = isToday ? '今日激活' : '当日激活'
  const inspectionColTitle = isToday ? '今日质检' : '当日质检'

  const columns: TableColumnsType<AggregatedSpecRow> = [
    {
      title: '规格',
      dataIndex: 'specLabel',
      key: 'specLabel',
      width: 240,
      render: (val: string) => (
        <Text strong copyable={{ text: val }} style={{ fontSize: 13 }}>
          {val}
        </Text>
      ),
    },
    {
      title: '机型',
      dataIndex: 'modelName',
      key: 'modelName',
      width: 150,
      render: (val: string) => <Text style={{ fontSize: 13 }}>{val}</Text>,
    },
    {
      title: '内存',
      dataIndex: 'storageLabel',
      key: 'storageLabel',
      width: 96,
      render: (val: string | null) =>
        val ? (
          <Tag variant="filled" className="font-mono" style={{ margin: 0 }}>
            {val}
          </Tag>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: '颜色',
      dataIndex: 'colorLabel',
      key: 'colorLabel',
      width: 130,
      render: (val: string | null) =>
        val ? (
          <Text style={{ fontSize: 13 }}>{val}</Text>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: activationColTitle,
      dataIndex: 'activations',
      key: 'activations',
      width: 175,
      render: (val: number) => {
        const pct = Math.min(100, Math.round((val / maxMetric) * 100))
        return (
          <Flex align="center" gap={10}>
            <Text
              strong
              className="font-mono"
              style={{
                width: 40,
                textAlign: 'right',
                color: val > 0 ? activationColor : token.colorTextTertiary,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {val.toLocaleString()}
            </Text>
            <div
              aria-hidden="true"
              style={{
                flex: 1,
                height: 7,
                borderRadius: 999,
                background: token.colorFillSecondary,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: val > 0 ? `${Math.max(pct, 6)}%` : '0%',
                  height: '100%',
                  borderRadius: 999,
                  background: activationColor,
                  transition: 'width 240ms ease',
                }}
              />
            </div>
          </Flex>
        )
      },
    },
    {
      title: inspectionColTitle,
      dataIndex: 'inspections',
      key: 'inspections',
      width: 175,
      render: (val: number) => {
        const pct = Math.min(100, Math.round((val / maxMetric) * 100))
        return (
          <Flex align="center" gap={10}>
            <Text
              strong
              className="font-mono"
              style={{
                width: 40,
                textAlign: 'right',
                color: val > 0 ? inspectionColor : token.colorTextTertiary,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {val.toLocaleString()}
            </Text>
            <div
              aria-hidden="true"
              style={{
                flex: 1,
                height: 7,
                borderRadius: 999,
                background: token.colorFillSecondary,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: val > 0 ? `${Math.max(pct, 6)}%` : '0%',
                  height: '100%',
                  borderRadius: 999,
                  background: inspectionColor,
                  transition: 'width 240ms ease',
                }}
              />
            </div>
          </Flex>
        )
      },
    },
    {
      title: '质检率',
      key: 'rate',
      width: 84,
      align: 'right',
      render: (_, row) => {
        if (row.activations <= 0) {
          return (
            <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
              -
            </Text>
          )
        }
        const pct = Math.round((row.inspections / row.activations) * 100)
        return (
          <Tag
            color={pct >= 100 ? 'success' : pct >= 50 ? 'processing' : 'default'}
            variant="filled"
            style={{ margin: 0, fontVariantNumeric: 'tabular-nums' }}
            className="font-mono"
          >
            {pct}%
          </Tag>
        )
      },
    },
  ]

  const headerTitle = formatSelectedTitle(dateLabel, isToday)
  const emptyDayLabel = isToday ? '今日' : dateLabel || '当日'

  return (
    <div
      className="console-table-shell"
      style={{
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        borderRadius: token.borderRadiusLG,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: isMobile ? '14px 14px 12px' : '16px 20px 14px',
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
          <div>
            <Flex align="center" gap={8} wrap="wrap">
              <Text strong style={{ fontSize: 15 }}>
                {headerTitle}
              </Text>
              <Tag variant="filled" style={{ margin: 0 }} className="font-mono">
                {aggregatedItems.length} 个规格
              </Tag>
            </Flex>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 2 }}>
              {dateLabel ? `${dateLabel} · ` : ''}
              合计激活 <strong className="font-mono">{totalActivations.toLocaleString()}</strong> · 质检{' '}
              <strong className="font-mono">{totalInspections.toLocaleString()}</strong>
            </Text>
          </div>

          <Flex align="center" gap={8} wrap="wrap" style={{ width: isMobile ? '100%' : 'auto' }}>
            {aggregatedItems.length > 0 && (
              <Input
                allowClear
                size="small"
                prefix={<SearchOutlined />}
                placeholder="筛选机型 / 内存 / 颜色"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                style={{ width: isMobile ? '100%' : 210 }}
              />
            )}
            <Segmented
              size="small"
              block={isMobile}
              aria-label="规格排序方式"
              value={sortBy}
              onChange={(val) => setSortBy(val as SortKey)}
              options={[
                { value: 'total', label: '按总量' },
                { value: 'activations', label: '按激活' },
                { value: 'inspections', label: '按质检' },
              ]}
            />
          </Flex>
        </Flex>
      </div>

      {/* Body */}
      {loading && aggregatedItems.length === 0 ? (
        <div style={{ padding: 20 }}>
          <Skeleton active paragraph={{ rows: 4 }} />
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div style={{ padding: '32px 16px' }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              aggregatedItems.length === 0
                ? `${emptyDayLabel}暂无激活或质检记录`
                : '没有匹配的机型规格'
            }
          />
        </div>
      ) : isMobile ? (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {filteredAndSorted.map((row, idx) => {
            const actPct = Math.min(100, Math.round((row.activations / maxMetric) * 100))
            const inspPct = Math.min(100, Math.round((row.inspections / maxMetric) * 100))
            const rate =
              row.activations > 0 ? Math.round((row.inspections / row.activations) * 100) : null

            return (
              <div
                key={row.groupKey}
                style={{
                  padding: '12px 14px',
                  borderBottom:
                    idx < filteredAndSorted.length - 1
                      ? `1px solid ${token.colorBorderSecondary}`
                      : undefined,
                }}
              >
                <Flex justify="space-between" align="flex-start" gap={8}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <Text strong copyable={{ text: row.specLabel }} style={{ fontSize: 13 }}>
                      {row.specLabel}
                    </Text>
                    <Flex align="center" gap={6} wrap="wrap" style={{ marginTop: 4 }}>
                      <Tag variant="filled" style={{ margin: 0, fontSize: 11 }}>
                        {row.modelName}
                      </Tag>
                      {row.storageLabel && (
                        <Tag variant="filled" className="font-mono" style={{ margin: 0, fontSize: 11 }}>
                          {row.storageLabel}
                        </Tag>
                      )}
                      {row.colorLabel && (
                        <Tag variant="filled" style={{ margin: 0, fontSize: 11 }}>
                          {row.colorLabel}
                        </Tag>
                      )}
                    </Flex>
                  </div>
                  {rate !== null && (
                    <Tag
                      color={rate >= 100 ? 'success' : rate >= 50 ? 'processing' : 'default'}
                      variant="filled"
                      className="font-mono"
                      style={{ margin: 0, flexShrink: 0 }}
                    >
                      质检率 {rate}%
                    </Tag>
                  )}
                </Flex>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                    marginTop: 10,
                  }}
                >
                  <div>
                    <Flex justify="space-between" align="baseline" style={{ marginBottom: 4 }}>
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        激活
                      </Text>
                      <Text strong className="font-mono" style={{ fontSize: 14, color: activationColor }}>
                        {row.activations.toLocaleString()}
                      </Text>
                    </Flex>
                    <div
                      aria-hidden="true"
                      style={{
                        height: 6,
                        borderRadius: 999,
                        background: token.colorFillSecondary,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: row.activations > 0 ? `${Math.max(actPct, 8)}%` : '0%',
                          height: '100%',
                          borderRadius: 999,
                          background: activationColor,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <Flex justify="space-between" align="baseline" style={{ marginBottom: 4 }}>
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        质检
                      </Text>
                      <Text strong className="font-mono" style={{ fontSize: 14, color: inspectionColor }}>
                        {row.inspections.toLocaleString()}
                      </Text>
                    </Flex>
                    <div
                      aria-hidden="true"
                      style={{
                        height: 6,
                        borderRadius: 999,
                        background: token.colorFillSecondary,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: row.inspections > 0 ? `${Math.max(inspPct, 8)}%` : '0%',
                          height: '100%',
                          borderRadius: 999,
                          background: inspectionColor,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <Table<AggregatedSpecRow>
          rowKey="groupKey"
          size="small"
          columns={columns}
          dataSource={filteredAndSorted}
          scroll={{ x: 860 }}
          pagination={filteredAndSorted.length > 20 ? { pageSize: 20, showSizeChanger: false } : false}
        />
      )}
    </div>
  )
}
