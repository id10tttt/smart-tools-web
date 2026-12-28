import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  App as AntdApp,
  Button,
  Descriptions,
  Drawer,
  Empty,
  Flex,
  Grid,
  Input,
  Select,
  Space,
  Spin,
  Switch,
  Table,
  Tag,
  Tooltip,
  Typography,
  theme,
  type TableColumnsType,
} from 'antd'
import { CopyOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons'
import { isUnauthorizedError } from '../../api/client'
import { listWorkerLogs } from '../../api/operations'
import type { WorkerLogItem } from '../../api/types'
import { DataTableShell } from '../../components/DataTableShell'
import { formatTime } from '../../utils/format'

const { Text } = Typography

const LEVEL_OPTIONS = [
  { value: 'all', label: '全部级别' },
  { value: 'INFO', label: 'INFO' },
  { value: 'WARNING', label: 'WARNING+' },
  { value: 'ERROR', label: 'ERROR' },
]

const SOURCE_OPTIONS = [
  { value: 'all', label: '全部进程' },
  { value: 'worker', label: 'worker' },
  { value: 'beat', label: 'beat' },
]

const LIMIT_OPTIONS = [
  { value: 100, label: '最近 100 条' },
  { value: 200, label: '最近 200 条' },
  { value: 500, label: '最近 500 条' },
]

function levelColor(level: string): string {
  switch (level.toUpperCase()) {
    case 'ERROR':
    case 'CRITICAL':
      return 'error'
    case 'WARNING':
      return 'warning'
    case 'INFO':
      return 'processing'
    default:
      return 'default'
  }
}

export function WorkerLogsPage() {
  const { message } = AntdApp.useApp()
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isCompact = !screens.md

  const [items, setItems] = useState<WorkerLogItem[]>([])
  const [totalBuffered, setTotalBuffered] = useState(0)
  const [redisAvailable, setRedisAvailable] = useState(true)
  const [level, setLevel] = useState('all')
  const [source, setSource] = useState('all')
  const [limit, setLimit] = useState(100)
  const [queryInput, setQueryInput] = useState('')
  const [query, setQuery] = useState('')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<WorkerLogItem | null>(null)

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true)
      setError(null)
      try {
        const res = await listWorkerLogs({
          level: level === 'all' ? undefined : level,
          source: source === 'all' ? undefined : source,
          q: query || undefined,
          limit,
        })
        setItems(res.items)
        setTotalBuffered(res.total_buffered)
        setRedisAvailable(res.redis_available)
      } catch (err) {
        if (isUnauthorizedError(err)) return
        setError(err instanceof Error ? err.message : '加载 Worker 日志失败')
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [level, source, query, limit]
  )

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (!autoRefresh) return
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void load(true)
      }
    }, 5000)
    return () => window.clearInterval(timer)
  }, [autoRefresh, load])

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      message.success('已复制')
    } catch {
      message.error('复制失败')
    }
  }

  const columns: TableColumnsType<WorkerLogItem> = useMemo(
    () => [
      {
        title: '时间',
        dataIndex: 'ts',
        key: 'ts',
        width: 168,
        render: (ts: string) => (
          <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
            {formatTime(ts)}
          </Text>
        ),
      },
      {
        title: '级别',
        dataIndex: 'level',
        key: 'level',
        width: 88,
        render: (lv: string) => (
          <Tag color={levelColor(lv)} variant="filled" style={{ margin: 0 }}>
            {lv}
          </Tag>
        ),
      },
      {
        title: '进程',
        dataIndex: 'source',
        key: 'source',
        width: 78,
        render: (src: string) => (
          <Tag color={src === 'beat' ? 'purple' : 'default'} variant="filled" style={{ margin: 0 }}>
            {src}
          </Tag>
        ),
      },
      {
        title: '任务 / 模块',
        key: 'logger',
        width: 220,
        ellipsis: true,
        render: (_, row) => (
          <div style={{ minWidth: 0 }}>
            {row.task && (
              <div>
                <Text className="font-mono" style={{ fontSize: 12 }} strong>
                  {row.task}
                </Text>
              </div>
            )}
            <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
              {row.logger}
            </Text>
          </div>
        ),
      },
      {
        title: '内容',
        dataIndex: 'message',
        key: 'message',
        ellipsis: true,
        render: (msg: string, row) => (
          <Space size={6} style={{ maxWidth: '100%' }}>
            {row.exc && (
              <Tag color="error" variant="filled" style={{ margin: 0, flexShrink: 0 }}>
                堆栈
              </Tag>
            )}
            <Text className="font-mono" style={{ fontSize: 12 }}>
              {msg}
            </Text>
          </Space>
        ),
      },
    ],
    []
  )

  const displayError =
    error || (!redisAvailable ? 'Redis 不可用，无法读取 Worker 日志' : null)

  return (
    <>
      <DataTableShell
        error={displayError}
        toolbar={
          isCompact ? (
            <Flex vertical gap={8}>
              <Input
                allowClear
                placeholder="搜索任务 / 模块 / 内容"
                prefix={<SearchOutlined />}
                value={queryInput}
                onChange={(e) => {
                  const v = e.target.value
                  setQueryInput(v)
                  if (!v) setQuery('')
                }}
                onPressEnter={() => setQuery(queryInput.trim())}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                <Select
                  aria-label="按日志级别筛选"
                  value={level}
                  onChange={setLevel}
                  options={LEVEL_OPTIONS}
                />
                <Select
                  aria-label="按进程筛选"
                  value={source}
                  onChange={setSource}
                  options={SOURCE_OPTIONS}
                />
                <Select
                  aria-label="显示条数"
                  value={limit}
                  onChange={setLimit}
                  options={LIMIT_OPTIONS}
                />
              </div>
              <Flex justify="space-between" align="center" gap={8}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  缓存 {totalBuffered} 条
                </Text>
                <Space size={10} align="center">
                  <Space size={6} align="center">
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      自动刷新
                    </Text>
                    <Switch size="small" checked={autoRefresh} onChange={setAutoRefresh} />
                  </Space>
                  <Button
                    icon={<ReloadOutlined />}
                    aria-label="刷新"
                    loading={loading}
                    onClick={() => void load()}
                  />
                </Space>
              </Flex>
            </Flex>
          ) : (
            <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
              <Space size={8} wrap align="center">
                <Select
                  aria-label="按日志级别筛选"
                  style={{ width: 124 }}
                  value={level}
                  onChange={setLevel}
                  options={LEVEL_OPTIONS}
                />
                <Select
                  aria-label="按进程筛选"
                  style={{ width: 112 }}
                  value={source}
                  onChange={setSource}
                  options={SOURCE_OPTIONS}
                />
                <Select
                  aria-label="显示条数"
                  style={{ width: 124 }}
                  value={limit}
                  onChange={setLimit}
                  options={LIMIT_OPTIONS}
                />
                <Input
                  allowClear
                  placeholder="搜索任务 / 模块 / 内容"
                  prefix={<SearchOutlined />}
                  style={{ width: 240 }}
                  value={queryInput}
                  onChange={(e) => {
                    const v = e.target.value
                    setQueryInput(v)
                    if (!v) setQuery('')
                  }}
                  onPressEnter={() => setQuery(queryInput.trim())}
                />
              </Space>

              <Space size={10} align="center">
                <Text type="secondary" style={{ fontSize: 12 }}>
                  缓存 {totalBuffered} 条
                </Text>
                <Space size={6} align="center">
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    自动刷新
                  </Text>
                  <Switch size="small" checked={autoRefresh} onChange={setAutoRefresh} />
                </Space>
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
          )
        }
      >
        {(bodyHeight, isMobile) =>
          isMobile ? (
            <Spin spinning={loading}>
              {items.length === 0 ? (
                <div style={{ padding: '36px 16px' }}>
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无 Worker 日志" />
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {items.map((row, idx) => (
                    <div
                      key={row.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelected(row)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelected(row)
                        }
                      }}
                      style={{
                        padding: '12px 14px',
                        borderBottom:
                          idx < items.length - 1
                            ? `1px solid ${token.colorBorderSecondary}`
                            : undefined,
                        cursor: 'pointer',
                      }}
                    >
                      <Flex justify="space-between" align="center" gap={8}>
                        <Space size={6}>
                          <Tag color={levelColor(row.level)} variant="filled" style={{ margin: 0 }}>
                            {row.level}
                          </Tag>
                          <Tag color={row.source === 'beat' ? 'purple' : 'default'} variant="filled" style={{ margin: 0 }}>
                            {row.source}
                          </Tag>
                          {row.exc && (
                            <Tag color="error" variant="filled" style={{ margin: 0 }}>
                              堆栈
                            </Tag>
                          )}
                        </Space>
                        <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                          {formatTime(row.ts)}
                        </Text>
                      </Flex>

                      <div style={{ marginTop: 6 }}>
                        <Text
                          className="font-mono"
                          style={{
                            fontSize: 12,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            wordBreak: 'break-word',
                          }}
                        >
                          {row.message}
                        </Text>
                      </div>

                      <div style={{ marginTop: 4 }}>
                        <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                          {row.task || row.logger}
                        </Text>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Spin>
          ) : (
            <Table<WorkerLogItem>
              rowKey="id"
              size="small"
              columns={columns}
              dataSource={items}
              loading={loading}
              pagination={false}
              scroll={bodyHeight !== undefined ? { x: 960, y: bodyHeight } : { x: 960 }}
              locale={{ emptyText: '暂无 Worker 日志' }}
              onRow={(record) => ({
                onClick: () => setSelected(record),
                style: { cursor: 'pointer' },
              })}
            />
          )
        }
      </DataTableShell>

      <Drawer
        title="日志详情"
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        width={isCompact ? '100%' : 640}
        extra={
          selected && (
            <Button
              size="small"
              icon={<CopyOutlined />}
              onClick={() =>
                void handleCopy(
                  selected.exc ? `${selected.message}\n\n${selected.exc}` : selected.message
                )
              }
            >
              复制
            </Button>
          )
        }
      >
        {selected && (
          <Flex vertical gap={16}>
            <Descriptions size="small" column={{ xs: 1, sm: 2 }} bordered>
              <Descriptions.Item label="时间">
                <span className="font-mono">{formatTime(selected.ts)}</span>
              </Descriptions.Item>
              <Descriptions.Item label="级别">
                <Tag color={levelColor(selected.level)} variant="filled" style={{ margin: 0 }}>
                  {selected.level}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="进程">
                <span className="font-mono">
                  {selected.source}
                  {selected.pid ? ` (PID ${selected.pid})` : ''}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="任务">
                <span className="font-mono">{selected.task || '-'}</span>
              </Descriptions.Item>
              <Descriptions.Item label="模块" span={2}>
                <span className="font-mono">{selected.logger}</span>
              </Descriptions.Item>
            </Descriptions>

            <div>
              <Text type="secondary" style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>
                日志内容
              </Text>
              <pre
                className="font-mono"
                style={{
                  margin: 0,
                  padding: 12,
                  borderRadius: token.borderRadiusLG,
                  background: token.colorFillAlter,
                  border: `1px solid ${token.colorBorderSecondary}`,
                  fontSize: 12,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  maxHeight: 280,
                  overflow: 'auto',
                }}
              >
                {selected.message}
              </pre>
            </div>

            {selected.exc && (
              <div>
                <Text type="danger" style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>
                  异常堆栈
                </Text>
                <pre
                  className="font-mono"
                  style={{
                    margin: 0,
                    padding: 12,
                    borderRadius: token.borderRadiusLG,
                    background: token.colorErrorBg,
                    border: `1px solid ${token.colorErrorBorder}`,
                    fontSize: 12,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    maxHeight: 360,
                    overflow: 'auto',
                  }}
                >
                  {selected.exc}
                </pre>
              </div>
            )}
          </Flex>
        )}
      </Drawer>
    </>
  )
}
