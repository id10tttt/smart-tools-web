import { useCallback, useEffect, useRef, useState } from 'react'
import {
  App as AntdApp,
  Button,
  Empty,
  Flex,
  Grid,
  Popover,
  Space,
  Spin,
  Table,
  Tooltip,
  Typography,
  theme,
  type TableColumnsType,
} from 'antd'
import {
  CheckOutlined,
  CloseOutlined,
  CloudSyncOutlined,
  DownOutlined,
  FilterOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { listCatalogItems, syncErpCatalog } from '../../api/operations'
import type { CatalogListResponse, CatalogModelItem } from '../../api/types'
import { DataTableShell } from '../../components/DataTableShell'
import { formatTime } from '../../utils/format'

const { Text } = Typography

const DEVICE_TYPE_OPTIONS = [
  { value: 'iphone', label: 'iPhone' },
  { value: 'ipad', label: 'iPad' },
  { value: 'mac', label: 'Mac' },
  { value: 'watch', label: 'Watch' },
] as const

const MAPPING_STATE_OPTIONS = [
  { value: 'colors', label: '缺颜色' },
  { value: 'products', label: '缺容量' },
  { value: 'complete', label: '已完整' },
] as const

export function CatalogPage() {
  const { token } = theme.useToken()
  const { message } = AntdApp.useApp()
  const screens = Grid.useBreakpoint()
  const isCompact = !screens.sm

  const [data, setData] = useState<CatalogListResponse | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [deviceType, setDeviceType] = useState<string>('iphone')
  const [missingFilter, setMissingFilter] = useState<string>('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(80)
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1)
      setQuery(searchInput.trim())
    }, 240)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const resp = await listCatalogItems({
        q: query,
        device_type: deviceType || undefined,
        missing: missingFilter || undefined,
        page,
        limit,
      })
      setData(resp)
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败')
    } finally {
      setLoading(false)
    }
  }, [query, deviceType, missingFilter, page, limit])

  useEffect(() => {
    void load()
  }, [load])

  const handleToggleDeviceType = (value: string) => {
    setPage(1)
    setDeviceType((prev) => (prev === value ? '' : value))
  }

  const handleToggleMissing = (value: string) => {
    setPage(1)
    setMissingFilter((prev) => (prev === value ? '' : value))
  }

  const handleSyncFromErp = async () => {
    setSyncing(true)
    try {
      const result = await syncErpCatalog()
      message.success(
        `同步完成：${result.models_count ?? 0} 机型 / ${result.products_count ?? 0} 容量 / ${result.colors_count ?? 0} 颜色`
      )
      await load()
    } catch (err) {
      message.error(err instanceof Error ? err.message : '同步失败')
    } finally {
      setSyncing(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setPage(1)
      setQuery(searchInput.trim())
    } else if (e.key === 'Backspace' && !searchInput) {
      if (missingFilter) {
        setPage(1)
        setMissingFilter('')
      } else if (deviceType) {
        setPage(1)
        setDeviceType('')
      }
    }
  }

  const summary = data?.summary
  const items = data?.items ?? []
  const lastSyncAt = summary?.last_sync?.synced_at || summary?.updated_at

  const activeDeviceLabel = DEVICE_TYPE_OPTIONS.find((o) => o.value === deviceType)?.label
  const activeMissingLabel = MAPPING_STATE_OPTIONS.find((o) => o.value === missingFilter)?.label

  const chipStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    height: 24,
    padding: '0 6px 0 8px',
    borderRadius: token.borderRadiusSM,
    background: token.colorPrimaryBg,
    border: `1px solid ${token.colorPrimaryBorder}`,
    color: token.colorPrimaryText,
    fontSize: 12,
    fontWeight: 500,
    whiteSpace: 'nowrap',
    flexShrink: 0,
    lineHeight: 1,
  }

  const chipCloseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 16,
    height: 16,
    border: 'none',
    padding: 0,
    background: 'transparent',
    color: 'inherit',
    opacity: 0.65,
    cursor: 'pointer',
    borderRadius: 3,
  }

  const pillStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    padding: '2px 8px',
    borderRadius: token.borderRadiusSM,
    border: `1px solid ${token.colorBorderSecondary}`,
    background: token.colorFillQuaternary,
    fontSize: 12,
    lineHeight: '18px',
    whiteSpace: 'nowrap',
  }

  const renderFilterMenuItem = (label: string, active: boolean, onClick: () => void) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        width: '100%',
        padding: '6px 10px',
        border: 'none',
        borderRadius: token.borderRadiusSM,
        background: active ? token.colorPrimaryBg : 'transparent',
        color: active ? token.colorPrimaryText : token.colorText,
        fontSize: 13,
        fontWeight: active ? 500 : 400,
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'background 0.15s ease',
      }}
    >
      <span>{label}</span>
      {active && <CheckOutlined style={{ fontSize: 11, color: token.colorPrimary }} />}
    </button>
  )

  const filterPopoverContent = (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: isCompact ? '1fr' : '148px 148px',
        gap: 12,
        padding: 4,
      }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '2px 10px 6px',
            fontSize: 11,
            fontWeight: 600,
            color: token.colorTextTertiary,
            letterSpacing: '0.02em',
          }}
        >
          <FilterOutlined style={{ fontSize: 11 }} />
          <span>设备类型</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {DEVICE_TYPE_OPTIONS.map((opt) =>
            renderFilterMenuItem(opt.label, deviceType === opt.value, () =>
              handleToggleDeviceType(opt.value)
            )
          )}
        </div>
      </div>

      <div
        style={{
          borderInlineStart: isCompact ? 'none' : `1px solid ${token.colorBorderSecondary}`,
          borderTop: isCompact ? `1px solid ${token.colorBorderSecondary}` : 'none',
          paddingInlineStart: isCompact ? 0 : 12,
          paddingTop: isCompact ? 10 : 0,
        }}
      >
        <div
          style={{
            padding: '2px 10px 6px',
            fontSize: 11,
            fontWeight: 600,
            color: token.colorTextTertiary,
            letterSpacing: '0.02em',
          }}
        >
          映射状态
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {MAPPING_STATE_OPTIONS.map((opt) =>
            renderFilterMenuItem(opt.label, missingFilter === opt.value, () =>
              handleToggleMissing(opt.value)
            )
          )}
        </div>
      </div>
    </div>
  )

  const columns: TableColumnsType<CatalogModelItem> = [
    {
      title: '机型',
      key: 'model',
      width: 240,
      render: (_, item) => (
        <div>
          <Text strong style={{ fontSize: 13 }}>
            {item.marketing_name || item.display_name || '-'}
          </Text>
          <div>
            <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
              {item.device_sku}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: '容量 / SKU',
      key: 'products',
      width: 340,
      render: (_, item) =>
        item.products.length === 0 ? (
          <Text type="secondary">-</Text>
        ) : (
          <Flex wrap="wrap" gap={6}>
            {item.products.map((prod) => {
              const code = prod.sku || prod.default_code
              return (
                <Tooltip
                  key={prod.storage}
                  title={prod.product_name || code || prod.storage}
                >
                  <span style={pillStyle}>
                    <span style={{ fontWeight: 500, color: token.colorText }}>
                      {prod.storage_label || prod.storage}
                    </span>
                    {code && (
                      <span
                        className="font-mono"
                        style={{ color: token.colorTextSecondary, fontSize: 11 }}
                      >
                        {code}
                      </span>
                    )}
                  </span>
                </Tooltip>
              )
            })}
          </Flex>
        ),
    },
    {
      title: '颜色',
      key: 'colors',
      render: (_, item) =>
        item.colors.length === 0 ? (
          <Text type="secondary">-</Text>
        ) : (
          <Flex wrap="wrap" gap={6}>
            {item.colors.map((c) => (
              <span key={c.color_code} style={pillStyle}>
                <span
                  className="font-mono"
                  style={{ color: token.colorTextSecondary, fontSize: 11 }}
                >
                  {c.color_code}
                </span>
                <span style={{ color: token.colorTextQuaternary }}>·</span>
                <span style={{ color: token.colorText }}>{c.color}</span>
              </span>
            ))}
          </Flex>
        ),
    },
    {
      title: '更新时间',
      dataIndex: 'updated_at',
      key: 'updated_at',
      width: 156,
      render: (val?: string | null) => (
        <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
          {formatTime(val)}
        </Text>
      ),
    },
  ]

  return (
    <DataTableShell
      error={error}
      toolbar={
        <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
          <div
            onClick={() => inputRef.current?.focus()}
            style={{
              flex: isCompact ? '1 1 100%' : '1 1 320px',
              maxWidth: isCompact ? '100%' : 560,
              minWidth: 0,
              minHeight: 34,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              paddingInline: '10px 4px',
              borderRadius: token.borderRadius,
              border: `1px solid ${searchFocused ? token.colorPrimary : token.colorBorder}`,
              boxShadow: searchFocused ? `0 0 0 2px ${token.controlOutline}` : 'none',
              background: token.colorBgContainer,
              transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              cursor: 'text',
            }}
          >
            <SearchOutlined
              aria-hidden="true"
              style={{ color: token.colorTextQuaternary, fontSize: 13, flexShrink: 0 }}
            />

            <Flex
              align="center"
              wrap="wrap"
              gap={5}
              style={{ flex: 1, minWidth: 0, paddingBlock: 3 }}
            >
              {activeDeviceLabel && (
                <span style={chipStyle}>
                  <span>{activeDeviceLabel}</span>
                  <button
                    type="button"
                    aria-label={`移除筛选 ${activeDeviceLabel}`}
                    style={chipCloseStyle}
                    onClick={(e) => {
                      e.stopPropagation()
                      setPage(1)
                      setDeviceType('')
                    }}
                  >
                    <CloseOutlined style={{ fontSize: 10 }} />
                  </button>
                </span>
              )}

              {activeMissingLabel && (
                <span style={chipStyle}>
                  <span>{activeMissingLabel}</span>
                  <button
                    type="button"
                    aria-label={`移除筛选 ${activeMissingLabel}`}
                    style={chipCloseStyle}
                    onClick={(e) => {
                      e.stopPropagation()
                      setPage(1)
                      setMissingFilter('')
                    }}
                  >
                    <CloseOutlined style={{ fontSize: 10 }} />
                  </button>
                </span>
              )}

              <input
                ref={inputRef}
                type="text"
                aria-label="搜索机型、SKU 或颜色"
                value={searchInput}
                placeholder="搜索..."
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleKeyDown}
                style={{
                  flex: '1 1 90px',
                  minWidth: 72,
                  height: 24,
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  color: token.colorText,
                  fontSize: 13,
                  padding: '0 2px',
                }}
              />
            </Flex>

            {searchInput && (
              <button
                type="button"
                aria-label="清空搜索"
                onClick={(e) => {
                  e.stopPropagation()
                  setSearchInput('')
                  setPage(1)
                  setQuery('')
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 22,
                  height: 22,
                  border: 'none',
                  background: 'transparent',
                  color: token.colorTextQuaternary,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <CloseOutlined style={{ fontSize: 11 }} />
              </button>
            )}

            <Popover
              content={filterPopoverContent}
              trigger="click"
              placement="bottomRight"
              open={filterOpen}
              onOpenChange={setFilterOpen}
              arrow={false}
            >
              <button
                type="button"
                aria-label="筛选条件"
                aria-expanded={filterOpen}
                onClick={(e) => e.stopPropagation()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 28,
                  height: 26,
                  border: 'none',
                  borderInlineStart: `1px solid ${token.colorBorderSecondary}`,
                  background: 'transparent',
                  color: filterOpen ? token.colorPrimary : token.colorTextSecondary,
                  cursor: 'pointer',
                  flexShrink: 0,
                  marginInlineStart: 2,
                }}
              >
                <DownOutlined style={{ fontSize: 11 }} />
              </button>
            </Popover>
          </div>

          <Space size={8} style={{ flexShrink: 0 }}>
            <Tooltip title={lastSyncAt ? `上次同步 ${formatTime(lastSyncAt)}` : undefined}>
              <Button
                type="primary"
                icon={<CloudSyncOutlined />}
                loading={syncing}
                disabled={summary ? !summary.configured : false}
                onClick={() => void handleSyncFromErp()}
              >
                从 ERP 同步
              </Button>
            </Tooltip>
            <Tooltip title="刷新">
              <Button
                icon={<ReloadOutlined />}
                aria-label="刷新"
                loading={loading}
                onClick={() => void load()}
              />
            </Tooltip>
          </Space>
        </Flex>
      }
      pagination={{
        page,
        limit,
        total: data?.total ?? 0,
        totalPages: data?.total_pages ?? 0,
        loading,
        onPageChange: setPage,
        onLimitChange: (nextLimit) => {
          setLimit(nextLimit)
          setPage(1)
        },
      }}
    >
      {(bodyHeight, isMobile) =>
        isMobile ? (
          <Spin spinning={loading}>
            {items.length === 0 ? (
              <div style={{ padding: '36px 16px' }}>
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无数据" />
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {items.map((item, idx) => (
                  <div
                    key={item.device_sku}
                    style={{
                      padding: '12px 14px',
                      borderBottom:
                        idx < items.length - 1
                          ? `1px solid ${token.colorBorderSecondary}`
                          : undefined,
                    }}
                  >
                    <Flex justify="space-between" align="baseline" gap={8}>
                      <Text strong style={{ fontSize: 14 }}>
                        {item.marketing_name || item.display_name || '-'}
                      </Text>
                      <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                        {item.device_sku}
                      </Text>
                    </Flex>

                    {item.products.length > 0 && (
                      <Flex wrap="wrap" gap={6} style={{ marginTop: 8 }}>
                        {item.products.map((prod) => (
                          <span key={prod.storage} style={pillStyle}>
                            <span style={{ fontWeight: 500 }}>
                              {prod.storage_label || prod.storage}
                            </span>
                            {(prod.sku || prod.default_code) && (
                              <span
                                className="font-mono"
                                style={{ color: token.colorTextSecondary, fontSize: 11 }}
                              >
                                {prod.sku || prod.default_code}
                              </span>
                            )}
                          </span>
                        ))}
                      </Flex>
                    )}

                    {item.colors.length > 0 && (
                      <Flex wrap="wrap" gap={6} style={{ marginTop: 6 }}>
                        {item.colors.map((c) => (
                          <span key={c.color_code} style={pillStyle}>
                            <span
                              className="font-mono"
                              style={{ color: token.colorTextSecondary, fontSize: 11 }}
                            >
                              {c.color_code}
                            </span>
                            <span style={{ color: token.colorTextQuaternary }}>·</span>
                            <span>{c.color}</span>
                          </span>
                        ))}
                      </Flex>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Spin>
        ) : (
          <Table<CatalogModelItem>
            rowKey="device_sku"
            size="small"
            columns={columns}
            dataSource={items}
            loading={loading}
            pagination={false}
            scroll={bodyHeight !== undefined ? { x: 900, y: bodyHeight } : { x: 900 }}
            locale={{ emptyText: '暂无数据' }}
          />
        )
      }
    </DataTableShell>
  )
}
