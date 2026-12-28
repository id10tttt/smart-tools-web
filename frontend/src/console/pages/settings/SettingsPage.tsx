import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Alert,
  App as AntdApp,
  Button,
  Descriptions,
  Flex,
  Grid,
  Skeleton,
  Space,
  Switch,
  Tag,
  Typography,
  theme,
} from 'antd'
import {
  AppleOutlined,
  CloudSyncOutlined,
  ReloadOutlined,
  RightOutlined,
} from '@ant-design/icons'
import { isUnauthorizedError } from '../../api/client'
import {
  getErpTraceSyncStatus,
  toggleErpTraceSync,
  triggerErpTraceSync,
} from '../../api/devices'
import type { ErpTraceSyncStatus } from '../../api/types'
import { getVppLocationOverview, type VppLocationOverview } from '../../api/vpp'
import { formatTime } from '../../utils/format'

const { Title, Text } = Typography

function getDaysRemaining(iso?: string | null): number | null {
  if (!iso) return null
  const ms = new Date(iso).getTime() - Date.now()
  if (Number.isNaN(ms)) return null
  return Math.ceil(ms / (24 * 60 * 60 * 1000))
}

export function SettingsPage() {
  const navigate = useNavigate()
  const { message } = AntdApp.useApp()
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.sm
  const isDark = token.colorBgLayout === '#000000'

  const [syncStatus, setSyncStatus] = useState<ErpTraceSyncStatus | null>(null)
  const [vppOverview, setVppOverview] = useState<VppLocationOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [togglingSync, setTogglingSync] = useState(false)
  const [triggeringSync, setTriggeringSync] = useState(false)

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [erpRes, vppRes] = await Promise.allSettled([
        getErpTraceSyncStatus(),
        getVppLocationOverview(),
      ])
      if (erpRes.status === 'fulfilled') {
        setSyncStatus(erpRes.value)
      }
      if (vppRes.status === 'fulfilled') {
        setVppOverview(vppRes.value)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  const handleToggleSync = async (checked: boolean) => {
    setTogglingSync(true)
    try {
      const data = await toggleErpTraceSync(checked)
      setSyncStatus(data)
      message.success(checked ? '已开启 ERP 追溯自动同步' : '已暂停 ERP 追溯自动同步')
    } catch (err) {
      if (isUnauthorizedError(err)) return
      message.error(err instanceof Error ? err.message : '切换同步开关失败')
    } finally {
      setTogglingSync(false)
    }
  }

  const handleTriggerSync = async () => {
    setTriggeringSync(true)
    try {
      const data = await triggerErpTraceSync()
      setSyncStatus(data)
      message.success('已触发 ERP 追溯同步任务')
    } catch (err) {
      if (isUnauthorizedError(err)) return
      message.error(err instanceof Error ? err.message : '触发同步失败')
    } finally {
      setTriggeringSync(false)
    }
  }

  const erpLast = syncStatus?.last_run
  const loc = vppOverview?.location
  const daysLeft = getDaysRemaining(loc?.token_expires_at)
  const webhookActive = Boolean(
    loc?.webhook_url && loc.subscribed_notifications?.includes('ASSET_MANAGEMENT')
  )

  const cardStyle = {
    background: token.colorBgContainer,
    border: `1px solid ${token.colorBorderSecondary}`,
    borderRadius: token.borderRadiusLG,
    overflow: 'hidden' as const,
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: isMobile ? 12 : 16,
        maxWidth: 960,
        width: '100%',
      }}
    >
      <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
        <div>
          <Title level={4} style={{ margin: 0, lineHeight: 1.3, letterSpacing: '-0.02em' }}>
            系统设置
          </Title>
          <Text type="secondary" style={{ fontSize: 12 }}>
            管理后台定时任务、外部系统同步开关与集成状态
          </Text>
        </div>

        <Button icon={<ReloadOutlined />} loading={loading} onClick={() => void loadAll()}>
          刷新状态
        </Button>
      </Flex>

      {/* Card 1: ERP 批次追溯同步 */}
      <div className="console-table-shell" style={cardStyle}>
        <div
          style={{
            padding: isMobile ? '14px' : '16px 20px',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
            <Flex align="center" gap={10}>
              <div
                aria-hidden="true"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: isDark ? 'rgba(10, 132, 255, 0.14)' : 'rgba(0, 113, 227, 0.08)',
                  color: token.colorPrimary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                  flexShrink: 0,
                }}
              >
                <CloudSyncOutlined />
              </div>
              <div>
                <Flex align="center" gap={8} wrap="wrap">
                  <Text strong style={{ fontSize: 15 }}>
                    ERP 批次追溯同步
                  </Text>
                  {syncStatus && (
                    <Tag
                      color={
                        !syncStatus.configured
                          ? 'default'
                          : syncStatus.running
                            ? 'processing'
                            : syncStatus.enabled
                              ? 'success'
                              : 'warning'
                      }
                      variant="filled"
                      style={{ margin: 0 }}
                    >
                      {!syncStatus.configured
                        ? '未配置凭据'
                        : syncStatus.running
                          ? '正在同步'
                          : syncStatus.enabled
                            ? '自动同步已开启'
                            : '自动同步已暂停'}
                    </Tag>
                  )}
                </Flex>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  定时从 ERP 拉取批次与设备追溯记录并合并至设备主档
                </Text>
              </div>
            </Flex>

            <Button
              type="primary"
              icon={<CloudSyncOutlined />}
              loading={triggeringSync || Boolean(syncStatus?.running)}
              disabled={!syncStatus?.configured}
              onClick={() => void handleTriggerSync()}
            >
              立即同步追溯
            </Button>
          </Flex>
        </div>

        <div style={{ padding: isMobile ? '14px' : '16px 20px' }}>
          {loading && !syncStatus ? (
            <Skeleton active paragraph={{ rows: 3 }} />
          ) : (
            <Flex vertical gap={14}>
              {syncStatus && !syncStatus.configured && (
                <Alert
                  type="warning"
                  showIcon
                  title="ERP 认证凭据未配置，无法开启自动同步或手动拉取追溯数据。"
                />
              )}

              {erpLast?.error && (
                <Alert
                  type="error"
                  showIcon
                  title={`上次同步异常：${erpLast.error}`}
                />
              )}

              <Flex
                justify="space-between"
                align="center"
                gap={16}
                style={{
                  padding: '12px 14px',
                  borderRadius: token.borderRadius,
                  background: token.colorFillTertiary,
                  border: `1px solid ${token.colorBorderSecondary}`,
                }}
              >
                <div>
                  <Text strong style={{ fontSize: 13, display: 'block' }}>
                    开启定时自动同步
                  </Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    开启后由 Celery 后台按增量游标自动拉取最新 ERP 批次追溯，无需重启服务
                  </Text>
                </div>
                <Switch
                  checked={Boolean(syncStatus?.enabled)}
                  loading={togglingSync}
                  disabled={!syncStatus?.configured}
                  aria-label="开启或暂停 ERP 追溯自动同步"
                  onChange={(checked) => void handleToggleSync(checked)}
                />
              </Flex>

              <Descriptions
                size="small"
                bordered
                column={{ xs: 1, sm: 2 }}
                items={[
                  {
                    key: 'last_time',
                    label: '上次完成时间',
                    children: (
                      <Text className="font-mono" style={{ fontSize: 12 }}>
                        {erpLast?.finished_at ? formatTime(erpLast.finished_at) : '尚无记录'}
                      </Text>
                    ),
                  },
                  {
                    key: 'last_counts',
                    label: '上次同步结果',
                    children: erpLast ? (
                      <Text className="font-mono" style={{ fontSize: 12 }}>
                        新增设备 {erpLast.devices_created ?? 0} · 更新设备 {erpLast.devices_updated ?? 0} · 新增追溯{' '}
                        {erpLast.traces_created ?? 0}
                      </Text>
                    ) : (
                      <Text type="secondary">-</Text>
                    ),
                  },
                ]}
              />
            </Flex>
          )}
        </div>
      </div>

      {/* Card 2: Apple VPP 集成状态 */}
      <div className="console-table-shell" style={cardStyle}>
        <div
          style={{
            padding: isMobile ? '14px' : '16px 20px',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
            <Flex align="center" gap={10}>
              <div
                aria-hidden="true"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: token.colorFillTertiary,
                  color: token.colorText,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 17,
                  flexShrink: 0,
                }}
              >
                <AppleOutlined />
              </div>
              <div>
                <Flex align="center" gap={8} wrap="wrap">
                  <Text strong style={{ fontSize: 15 }}>
                    Apple VPP 集成
                  </Text>
                  {vppOverview && (
                    <Tag
                      color={vppOverview.vpp_enabled ? (webhookActive ? 'success' : 'warning') : 'default'}
                      variant="filled"
                      style={{ margin: 0 }}
                    >
                      {!vppOverview.vpp_enabled
                        ? '未配置令牌'
                        : webhookActive
                          ? 'Webhook 已订阅'
                          : 'Webhook 未订阅'}
                    </Tag>
                  )}
                </Flex>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Apple Business Manager 令牌、Webhook 回调与许可自动回收策略
                </Text>
              </div>
            </Flex>

            <Button onClick={() => navigate('/console/vpp')}>
              前往 VPP 管理 <RightOutlined style={{ fontSize: 11 }} />
            </Button>
          </Flex>
        </div>

        <div style={{ padding: isMobile ? '14px' : '16px 20px' }}>
          {loading && !vppOverview ? (
            <Skeleton active paragraph={{ rows: 3 }} />
          ) : (
            <Descriptions
              size="small"
              bordered
              column={{ xs: 1, sm: 2 }}
              items={[
                {
                  key: 'org',
                  label: '组织名称',
                  children: loc?.organization_name || '-',
                },
                {
                  key: 'uid',
                  label: 'Apple uId',
                  children: (
                    <Text className="font-mono" style={{ fontSize: 12 }}>
                      {loc?.apple_uid || '-'}
                    </Text>
                  ),
                },
                {
                  key: 'token_exp',
                  label: '内容令牌剩余',
                  children:
                    daysLeft !== null ? (
                      <Space size={6}>
                        <Text
                          className="font-mono"
                          type={daysLeft <= 7 ? 'danger' : daysLeft <= 30 ? 'warning' : undefined}
                          style={{ fontSize: 12 }}
                        >
                          {Math.max(daysLeft, 0)} 天
                        </Text>
                        <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                          ({formatTime(loc?.token_expires_at)})
                        </Text>
                      </Space>
                    ) : (
                      '-'
                    ),
                },
                {
                  key: 'expire_days',
                  label: '许可自动回收',
                  children:
                    vppOverview && vppOverview.license_expire_days > 0
                      ? `分配满 ${vppOverview.license_expire_days} 天自动回收`
                      : '未启用',
                },
                {
                  key: 'webhook',
                  label: 'Webhook 回调地址',
                  span: 2,
                  children: (
                    <Text className="font-mono" style={{ fontSize: 12, wordBreak: 'break-all' }}>
                      {loc?.webhook_url || vppOverview?.configured_webhook_url || '未配置'}
                    </Text>
                  ),
                },
              ]}
            />
          )}
        </div>
      </div>
    </div>
  )
}
