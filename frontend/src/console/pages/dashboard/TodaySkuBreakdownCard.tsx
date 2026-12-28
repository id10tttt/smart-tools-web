import { useMemo, useState } from 'react'
import { Empty, Flex, Grid, Input, Segmented, Skeleton, Table, Tag, Typography, theme, type TableColumnsType } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import type { TodaySkuStat } from '../../api/types'

const { Text } = Typography

interface TodaySkuBreakdownCardProps {
  items: TodaySkuStat[]
  totalActivations: number
  totalInspections: number
  dateLabel?: string
  loading: boolean
}

type SortKey = 'total' | 'activations' | 'inspections'

export function TodaySkuBreakdownCard({
  items,
  totalActivations,
  totalInspections,
  dateLabel,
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

  const filteredAndSorted = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    const filtered = q
      ? items.filter((item) => {
          const hay = [item.sku || '未映射 sku', item.marketing_name, item.storage_label]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
          return hay.includes(q)
        })
      : items

    return [...filtered].sort((a, b) => {
      if (sortBy === 'activations') {
        return b.activations - a.activations || b.inspections - a.inspections
      }
      if (sortBy === 'inspections') {
        return b.inspections - a.inspections || b.activations - a.activations
      }
      return (
        b.activations + b.inspections - (a.activations + a.inspections) ||
        b.activations - a.activations
      )
    })
  }, [items, keyword, sortBy])

  const maxMetric = useMemo(
    () => items.reduce((acc, item) => Math.max(acc, item.activations, item.inspections), 1),
    [items]
  )

  const columns: TableColumnsType<TodaySkuStat> = [
    {
      title: 'SKU / 机型规格',
      key: 'sku',
      render: (_, row) => {
        const spec = [row.marketing_name, row.storage_label].filter(Boolean).join(' · ')
        return (
          <div style={{ minWidth: 0 }}>
            {row.sku ? (
              <Text strong copyable={{ text: row.sku }} className="font-mono" style={{ fontSize: 13 }}>
                {row.sku}
              </Text>
            ) : (
              <Tag color="default" variant="filled" style={{ margin: 0 }}>
                未映射 SKU
              </Tag>
            )}
            {spec && (
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {spec}
                </Text>
              </div>
            )}
          </div>
        )
      },
    },
    {
      title: '今日激活',
      dataIndex: 'activations',
      key: 'activations',
      width: 210,
      render: (val: number) => {
        const pct = Math.min(100, Math.round((val / maxMetric) * 100))
        return (
          <Flex align="center" gap={10}>
            <Text
              strong
              className="font-mono"
              style={{
                width: 44,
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
      title: '今日质检',
      dataIndex: 'inspections',
      key: 'inspections',
      width: 210,
      render: (val: number) => {
        const pct = Math.min(100, Math.round((val / maxMetric) * 100))
        return (
          <Flex align="center" gap={10}>
            <Text
              strong
              className="font-mono"
              style={{
                width: 44,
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
      width: 96,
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
                今日 SKU 激活与质检统计
              </Text>
              <Tag variant="filled" style={{ margin: 0 }} className="font-mono">
                {items.length} 个 SKU
              </Tag>
            </Flex>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 2 }}>
              {dateLabel ? `${dateLabel} · ` : ''}
              合计激活 <strong className="font-mono">{totalActivations.toLocaleString()}</strong> · 质检{' '}
              <strong className="font-mono">{totalInspections.toLocaleString()}</strong>
            </Text>
          </div>

          <Flex align="center" gap={8} wrap="wrap" style={{ width: isMobile ? '100%' : 'auto' }}>
            {items.length > 0 && (
              <Input
                allowClear
                size="small"
                prefix={<SearchOutlined />}
                placeholder="筛选 SKU / 机型"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                style={{ width: isMobile ? '100%' : 190 }}
              />
            )}
            <Segmented
              size="small"
              block={isMobile}
              aria-label="SKU 排序方式"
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
      {loading && items.length === 0 ? (
        <div style={{ padding: 20 }}>
          <Skeleton active paragraph={{ rows: 4 }} />
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div style={{ padding: '32px 16px' }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={items.length === 0 ? '今日暂无 SKU 激活或质检记录' : '没有匹配的 SKU'}
          />
        </div>
      ) : isMobile ? (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {filteredAndSorted.map((row, idx) => {
            const spec = [row.marketing_name, row.storage_label].filter(Boolean).join(' · ')
            const actPct = Math.min(100, Math.round((row.activations / maxMetric) * 100))
            const inspPct = Math.min(100, Math.round((row.inspections / maxMetric) * 100))
            const rate =
              row.activations > 0 ? Math.round((row.inspections / row.activations) * 100) : null

            return (
              <div
                key={row.sku ?? `__unmapped_${idx}`}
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
                    {row.sku ? (
                      <Text
                        strong
                        copyable={{ text: row.sku }}
                        className="font-mono"
                        style={{ fontSize: 13, wordBreak: 'break-all' }}
                      >
                        {row.sku}
                      </Text>
                    ) : (
                      <Tag color="default" variant="filled" style={{ margin: 0 }}>
                        未映射 SKU
                      </Tag>
                    )}
                    {spec && (
                      <div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {spec}
                        </Text>
                      </div>
                    )}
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
        <Table<TodaySkuStat>
          rowKey={(row) => row.sku ?? '__unmapped__'}
          size="small"
          columns={columns}
          dataSource={filteredAndSorted}
          pagination={filteredAndSorted.length > 20 ? { pageSize: 20, showSizeChanger: false } : false}
        />
      )}
    </div>
  )
}
