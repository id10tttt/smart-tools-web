import { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  App as AntdApp,
  Button,
  Descriptions,
  Drawer,
  Empty,
  Flex,
  Grid,
  Spin,
  Tag,
  Typography,
  theme,
} from 'antd'
import { CopyOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { ConsoleApiError } from '../../api/client'
import { getRequestLogDetail } from '../../api/operations'
import type { RequestLogDetail, RequestLogItem } from '../../api/types'
import { StatusCodeBadge } from '../../components/StatusCodeBadge'
import { formatBytes, formatTime } from '../../utils/format'

const { Text } = Typography

interface RequestLogDetailDrawerProps {
  log: RequestLogItem | null
  onClose: () => void
}

function formatBodyContent(raw?: string | null): { text: string; isJson: boolean } | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    return {
      text: JSON.stringify(parsed, null, 2),
      isJson: true,
    }
  } catch {
    return {
      text: raw,
      isJson: false,
    }
  }
}

export function RequestLogDetailDrawer({ log, onClose }: RequestLogDetailDrawerProps) {
  const navigate = useNavigate()
  const { message } = AntdApp.useApp()
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.md
  const [detail, setDetail] = useState<RequestLogDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!log) {
      setDetail(null)
      setError(null)
      return
    }
    let cancelled = false
    setLoading(true)
    setError(null)
    setDetail(null)
    getRequestLogDetail(log.id)
      .then((res) => {
        if (!cancelled) setDetail(res)
      })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ConsoleApiError && err.status === 401) {
          navigate('/console/login', { replace: true })
          return
        }
        setError(err instanceof Error ? err.message : '加载请求详情失败')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [log, navigate])

  const current = detail ?? log
  const formattedBody = useMemo(
    () => formatBodyContent(detail?.request_body),
    [detail?.request_body]
  )
  const queryEntries = useMemo(() => {
    if (!current?.query_string) return []
    return Array.from(new URLSearchParams(current.query_string).entries())
  }, [current?.query_string])

  const handleCopyBody = async () => {
    if (!formattedBody) return
    try {
      await navigator.clipboard.writeText(formattedBody.text)
      message.success('已复制请求内容')
    } catch {
      message.error('复制失败，请手动选中复制')
    }
  }

  return (
    <Drawer
      open={Boolean(log)}
      onClose={onClose}
      width={isMobile ? '100%' : 720}
      styles={{ body: { paddingTop: 16 } }}
      title={
        current ? (
          <Flex align="center" gap={8} wrap="wrap">
            <Tag color="blue" variant="filled" style={{ marginInlineEnd: 0 }}>
              {current.method}
            </Tag>
            <Text className="font-mono" style={{ fontSize: 13 }} ellipsis={{ tooltip: current.path }}>
              {current.path}
            </Text>
            <StatusCodeBadge code={current.status_code} />
          </Flex>
        ) : (
          '请求详情'
        )
      }
    >
      {error && (
        <Alert
          type="error"
          showIcon
          title={error}
          style={{ marginBottom: 16 }}
        />
      )}

      {current && (
        <Flex vertical gap={16}>
          <Descriptions
            bordered
            size="small"
            column={{ xs: 1, sm: 2 }}
            items={[
              {
                key: 'created_at',
                label: '请求时间',
                children: (
                  <Text className="font-mono" style={{ fontSize: 12 }}>
                    {formatTime(current.created_at)}
                  </Text>
                ),
              },
              {
                key: 'duration',
                label: '耗时 / 体积',
                children: (
                  <Text className="font-mono" style={{ fontSize: 12 }}>
                    {current.duration_ms.toFixed(1)} ms / {formatBytes(current.request_bytes)}
                  </Text>
                ),
              },
              {
                key: 'source',
                label: '来源',
                children: (
                  <Text className="font-mono" style={{ fontSize: 12 }}>
                    {current.source || '-'}
                  </Text>
                ),
              },
              {
                key: 'imei',
                label: 'IMEI',
                children: current.imei ? (
                  <Text copyable className="font-mono" style={{ fontSize: 12 }}>
                    {current.imei}
                  </Text>
                ) : (
                  '-'
                ),
              },
              {
                key: 'client_ip',
                label: '客户端 IP',
                children: (
                  <Text className="font-mono" style={{ fontSize: 12 }}>
                    {current.client_ip || '-'}
                  </Text>
                ),
              },
              {
                key: 'error_code',
                label: '错误码',
                children: current.error_code ? (
                  <Text type="danger" className="font-mono" style={{ fontSize: 12 }}>
                    {current.error_code}
                  </Text>
                ) : (
                  '-'
                ),
              },
            ]}
          />

          {queryEntries.length > 0 && (
            <div>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>
                Query 参数
              </Text>
              <Descriptions
                bordered
                size="small"
                column={1}
                items={queryEntries.map(([k, v], idx) => ({
                  key: `${k}-${idx}`,
                  label: (
                    <Text className="font-mono" style={{ fontSize: 12 }}>
                      {k}
                    </Text>
                  ),
                  children: (
                    <Text className="font-mono" style={{ fontSize: 12, wordBreak: 'break-all' }}>
                      {v}
                    </Text>
                  ),
                }))}
              />
            </div>
          )}

          <div>
            <Flex justify="space-between" align="center" style={{ marginBottom: 8 }}>
              <Flex align="center" gap={8}>
                <Text strong>请求体内容</Text>
                {formattedBody && (
                  <Tag variant="filled" style={{ marginInlineEnd: 0 }}>
                    {formattedBody.isJson ? 'JSON' : 'TEXT'}
                  </Tag>
                )}
              </Flex>
              {formattedBody && (
                <Button size="small" icon={<CopyOutlined />} onClick={() => void handleCopyBody()}>
                  复制内容
                </Button>
              )}
            </Flex>

            {loading ? (
              <Flex
                justify="center"
                align="center"
                style={{
                  minHeight: 160,
                  borderRadius: token.borderRadiusLG,
                  border: `1px solid ${token.colorBorderSecondary}`,
                  background: token.colorFillQuaternary,
                }}
              >
                <Spin />
              </Flex>
            ) : formattedBody ? (
              <pre
                className="font-mono"
                style={{
                  margin: 0,
                  padding: 14,
                  fontSize: 12,
                  lineHeight: 1.55,
                  maxHeight: '55vh',
                  overflow: 'auto',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  borderRadius: token.borderRadiusLG,
                  border: `1px solid ${token.colorBorderSecondary}`,
                  background: token.colorFillQuaternary,
                  color: token.colorText,
                }}
              >
                {formattedBody.text}
              </pre>
            ) : (
              <div
                style={{
                  padding: '24px 12px',
                  borderRadius: token.borderRadiusLG,
                  border: `1px dashed ${token.colorBorderSecondary}`,
                }}
              >
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="无请求体"
                />
              </div>
            )}
          </div>
        </Flex>
      )}
    </Drawer>
  )
}
