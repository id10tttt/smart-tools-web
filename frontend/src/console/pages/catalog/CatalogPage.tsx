import { useCallback, useEffect, useState } from 'react'
import {
  App as AntdApp,
  Button,
  Empty,
  Flex,
  Grid,
  Input,
  Segmented,
  Space,
  Spin,
  Table,
  Tag,
  Tooltip,
  Typography,
  theme,
  type TableColumnsType,
} from 'antd'
import {
  BgColorsOutlined,
  CloudSyncOutlined,
  DatabaseOutlined,
  MobileOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { listCatalogItems, syncErpCatalog } from '../../api/operations'
import type { CatalogListResponse, CatalogModelItem } from '../../api/types'
import { DataTableShell } from '../../components/DataTableShell'
import { formatTime } from '../../utils/format'

const { Text } = Typography

const FILTER_OPTIONS = [
  { value: 'all', label: '全部' },
  { value: 'colors', label: '缺颜色' },
  { value: 'products', label: '缺容量' },
]

export function CatalogPage() {
  const { token } = theme.useToken()
  const { message } = AntdApp.useApp()
  const screens = Grid.useBreakpoint()
  const isCompact = !screens.sm

  const [data, setData] = useState<CatalogListResponse | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [missingFilter, setMissingFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(80)
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const resp = await listCatalogItems({
        q: query,
        missing: missingFilter,
        page,
        limit,
      })
      setData(resp)
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载设备映射失败')
    } finally {
      setLoading(false)
    }
  }, [query, missingFilter, page, limit])

  useEffect(() => {
    void load()
  }, [load])

  const handleSearch = (value: string) => {
    setPage(1)
    setQuery(value.trim())
  }

  const handleFilterChange = (value: string) => {
    setPage(1)
    setMissingFilter(value)
  }

  const handleSyncFromErp = async () => {
    setSyncing(true)
    try {
      const result = await syncErpCatalog()
      message.success(
        `已从 ERP 同步：${result.models_count ?? 0} 个机型、${result.products_count ?? 0} 条容量 SKU、${result.colors_count ?? 0} 条颜色映射`
      )
      await load()
    } catch (err) {
      message.error(err instanceof Error ? err.message : '从 ERP 同步映射失败')
    } finally {
      setSyncing(false)
    }
  }

  const summary = data?.summary
  const items = data?.items ?? []

  const columns: TableColumnsType<CatalogModelItem> = [
    {
      title: '机型标识 / 名称',
      key: 'model',
      width: 240,
      render: (_, item) => (
        <div>
          <Flex align="center" gap={6} wrap="wrap">
            <Text strong style={{ fontSize: 13 }}>
              {item.marketing_name || item.display_name || '-'}
            </Text>
            {item.series && (
              <Tag variant="filled" style={{ margin: 0, fontSize: 11 }}>
                {item.series}
              </Tag>
            )}
          </Flex>
          <div>
            <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
              {item.device_sku}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: '容量 / SKU 映射',
      key: 'products',
      width: 340,
      render: (_, item) =>
        item.products.length === 0 ? (
          <Tag color="warning" variant="filled" style={{ margin: 0 }}>
            未配置容量
          </Tag>
        ) : (
          <Flex wrap="wrap" gap={6}>
            {item.products.map((prod) => {
              const code = prod.sku || prod.default_code
              return (
                <Tooltip
                  key={prod.storage}
                  title={
                    <div>
                      <div>产品：{prod.product_name || '-'}</div>
                      <div>SKU：{code || '-'}</div>
                      <div>原始字节：{prod.storage}</div>
                    </div>
                  }
                >
                  <Tag color="blue" variant="filled" style={{ margin: 0 }}>
                    <span>{prod.storage_label || prod.storage}</span>
                    {code && (
                      <span className="font-mono" style={{ opacity: 0.78, marginLeft: 4 }}>
                        {code}
                      </span>
                    )}
                  </Tag>
                </Tooltip>
              )
            })}
          </Flex>
        ),
    },
    {
      title: '颜色映射（代码 → 颜色）',
      key: 'colors',
      render: (_, item) =>
        item.colors.length === 0 ? (
          <Tag color="warning" variant="filled" style={{ margin: 0 }}>
            未配置颜色
          </Tag>
        ) : (
          <Flex wrap="wrap" gap={6}>
            {item.colors.map((c) => (
              <Tag key={c.color_code} variant="filled" style={{ margin: 0 }}>
                <span className="font-mono" style={{ opacity: 0.72 }}>
                  {c.color_code}
                </span>
                <span style={{ margin: '0 4px', opacity: 0.45 }}>→</span>
                <span>{c.color}</span>
              </Tag>
            ))}
          </Flex>
        ),
    },
    {
      title: '同步时间',
      dataIndex: 'updated_at',
      key: 'updated_at',
      width: 164,
      render: (val?: string | null) => (
        <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
          {formatTime(val)}
        </Text>
      ),
    },
  ]

  const lastSyncAt = summary?.last_sync?.synced_at || summary?.updated_at

  return (
    <DataTableShell
      error={error}
      toolbar={
        <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
          <Flex align="center" wrap="wrap" gap={8} style={{ flex: isCompact ? '1 1 100%' : undefined }}>
            <Input
              allowClear
              value={searchInput}
              placeholder="搜索 ProductType / 机型 / SKU / 颜色"
              prefix={<SearchOutlined style={{ color: token.colorTextQuaternary }} />}
              style={{ width: isCompact ? '100%' : 260 }}
              onChange={(e) => {
                setSearchInput(e.target.value)
                if (!e.target.value) {
                  handleSearch('')
                }
              }}
              onPressEnter={() => handleSearch(searchInput)}
            />
            <Segmented
              block={isCompact}
              style={{ width: isCompact ? '100%' : undefined }}
              value={missingFilter}
              onChange={(value) => handleFilterChange(String(value))}
              options={FILTER_OPTIONS}
            />
            <Space size={6} wrap>
              <Tag icon={<MobileOutlined />} color="processing" variant="filled" style={{ margin: 0 }}>
                机型 <span className="font-mono">{summary?.models_count ?? 0}</span>
              </Tag>
              <Tag icon={<DatabaseOutlined />} color="blue" variant="filled" style={{ margin: 0 }}>
                容量 SKU <span className="font-mono">{summary?.products_count ?? 0}</span>
              </Tag>
              <Tag icon={<BgColorsOutlined />} color="purple" variant="filled" style={{ margin: 0 }}>
                颜色 <span className="font-mono">{summary?.colors_count ?? 0}</span>
              </Tag>
              <Tag variant="filled" style={{ margin: 0 }}>
                只读 · 同步自 ERP
              </Tag>
            </Space>
          </Flex>

          <Space size={8} wrap>
            {lastSyncAt && !isCompact && (
              <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
                上次同步 {formatTime(lastSyncAt)}
              </Text>
            )}
            <Tooltip
              title={
                summary && !summary.configured
                  ? '后端未配置 ERP_BASE_URL，无法同步'
                  : '强制从 ERP 拉取最新型号、容量与颜色映射并覆盖本地表'
              }
            >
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
            <Tooltip title="刷新列表">
              <Button
                icon={<ReloadOutlined />}
                aria-label="刷新列表"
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
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="暂无映射数据，请点击「从 ERP 同步」拉取"
                />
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
                    <Flex justify="space-between" align="flex-start" gap={8}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <Text strong style={{ fontSize: 14 }}>
                          {item.marketing_name || item.display_name || '-'}
                        </Text>
                        <div>
                          <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
                            {item.device_sku}
                          </Text>
                        </div>
                      </div>
                      {item.series && (
                        <Tag variant="filled" style={{ margin: 0, flexShrink: 0 }}>
                          {item.series}
                        </Tag>
                      )}
                    </Flex>

                    <div style={{ marginTop: 8 }}>
                      <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>
                        容量 / SKU
                      </Text>
                      {item.products.length === 0 ? (
                        <Tag color="warning" variant="filled" style={{ margin: 0 }}>
                          未配置容量
                        </Tag>
                      ) : (
                        <Flex wrap="wrap" gap={6}>
                          {item.products.map((prod) => (
                            <Tag key={prod.storage} color="blue" variant="filled" style={{ margin: 0 }}>
                              {prod.storage_label || prod.storage}
                              {(prod.sku || prod.default_code) && (
                                <span className="font-mono" style={{ opacity: 0.78, marginLeft: 4 }}>
                                  {prod.sku || prod.default_code}
                                </span>
                              )}
                            </Tag>
                          ))}
                        </Flex>
                      )}
                    </div>

                    <div style={{ marginTop: 8 }}>
                      <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>
                        颜色映射
                      </Text>
                      {item.colors.length === 0 ? (
                        <Tag color="warning" variant="filled" style={{ margin: 0 }}>
                          未配置颜色
                        </Tag>
                      ) : (
                        <Flex wrap="wrap" gap={6}>
                          {item.colors.map((c) => (
                            <Tag key={c.color_code} variant="filled" style={{ margin: 0 }}>
                              <span className="font-mono" style={{ opacity: 0.72 }}>
                                {c.color_code}
                              </span>
                              <span style={{ margin: '0 4px', opacity: 0.45 }}>→</span>
                              <span>{c.color}</span>
                            </Tag>
                          ))}
                        </Flex>
                      )}
                    </div>

                    <div style={{ marginTop: 8 }}>
                      <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                        同步时间 {formatTime(item.updated_at)}
                      </Text>
                    </div>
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
            scroll={bodyHeight !== undefined ? { x: 960, y: bodyHeight } : { x: 960 }}
            locale={{ emptyText: '暂无映射数据，请点击「从 ERP 同步」拉取' }}
          />
        )
      }
    </DataTableShell>
  )
}
