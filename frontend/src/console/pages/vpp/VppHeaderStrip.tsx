import {
  Alert,
  Button,
  Divider,
  Flex,
  Grid,
  Space,
  Switch,
  Tooltip,
  Typography,
  theme,
} from 'antd'
import {
  AppleOutlined,
  CloudSyncOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import type { VppLocationOverview } from '../../api/vpp'
import { formatTime } from '../../utils/format'

const { Text } = Typography

interface VppHeaderStripProps {
  overview: VppLocationOverview | null
  loading: boolean
  syncing: boolean
  autoRefresh: boolean
  onAutoRefreshChange: (next: boolean) => void
  onRefresh: () => void
  onSync: () => void
  onOpenAssignModal: () => void
}

function getDaysRemaining(iso?: string | null): number | null {
  if (!iso) return null
  const ms = new Date(iso).getTime() - Date.now()
  if (Number.isNaN(ms)) return null
  return Math.ceil(ms / (24 * 60 * 60 * 1000))
}

export function VppHeaderStrip({
  overview,
  loading,
  syncing,
  autoRefresh,
  onAutoRefreshChange,
  onRefresh,
  onSync,
  onOpenAssignModal,
}: VppHeaderStripProps) {
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.md
  const isDark = token.colorBgLayout === '#000000'
  const loc = overview?.location
  const counts = overview?.task_counts ?? {}
  const activeCount = (counts.queued ?? 0) + (counts.submitted ?? 0) + (counts.verifying ?? 0)
  const readyCount = (counts.ready ?? 0) + (counts.installed ?? 0)
  const failedCount = counts.failed ?? 0
  const daysLeft = getDaysRemaining(loc?.token_expires_at)
  const webhookActive = Boolean(
    loc?.webhook_url && loc.subscribed_notifications?.includes('ASSET_MANAGEMENT')
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
      {overview && !overview.vpp_enabled && (
        <Alert
          type="warning"
          showIcon
          banner
          title="VPP 令牌尚未配置：请在后端 .env 设置 VPP_TOKEN_FILE（指向挂载的 .vpptoken）与 VPP_WEBHOOK_SECRET 后重启服务。"
        />
      )}

      {loc?.last_error && (
        <Alert
          type="error"
          showIcon
          banner
          title={`上次资产同步失败：${loc.last_error}`}
        />
      )}

      {daysLeft !== null && daysLeft <= 30 && (
        <Alert
          type={daysLeft <= 7 ? 'error' : 'warning'}
          showIcon
          banner
          title={
            daysLeft <= 0
              ? 'Apple 内容令牌已过期，请立即在 Apple Business Manager 重新下载 .vpptoken 并替换文件。'
              : `Apple 内容令牌将在 ${daysLeft} 天后到期（${formatTime(loc?.token_expires_at)}），请及时续期替换 .vpptoken 文件。`
          }
        />
      )}

      <div
        className="console-table-shell"
        style={{
          background: token.colorBgContainer,
          border: `1px solid ${token.colorBorderSecondary}`,
          borderRadius: token.borderRadiusLG,
          padding: isMobile ? '12px 14px' : '14px 18px',
        }}
      >
        <Flex justify="space-between" align="center" wrap="wrap" gap={16}>
          {/* 左侧：组织身份 + 精简连接状态 + 次级元数据行 */}
          <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Flex align="center" gap={10} wrap="wrap">
              <Space size={7} align="center">
                <AppleOutlined style={{ fontSize: 17, color: token.colorText }} />
                <Text
                  strong
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    letterSpacing: '-0.015em',
                    color: token.colorText,
                  }}
                >
                  {loc?.organization_name || 'Apple VPP 分发服务'}
                </Text>
              </Space>

              <Tooltip
                title={
                  loc?.webhook_url
                    ? `回调地址：${loc.webhook_url}（已订阅：${loc.subscribed_notifications.join(', ') || '无'}）`
                    : `未向 Apple 注册 Webhook（目标：${overview?.configured_webhook_url || '未配置'}）`
                }
              >
                <span
                  className="apple-status-pill"
                  style={{
                    background: webhookActive
                      ? isDark
                        ? 'rgba(48, 209, 88, 0.16)'
                        : 'rgba(52, 199, 89, 0.12)'
                      : isDark
                        ? 'rgba(255, 159, 10, 0.16)'
                        : 'rgba(255, 149, 0, 0.12)',
                    color: webhookActive
                      ? isDark
                        ? '#30D158'
                        : '#1D7A36'
                      : isDark
                        ? '#FFB340'
                        : '#A85600',
                  }}
                >
                  <span
                    className="apple-status-dot"
                    aria-hidden="true"
                    style={{
                      backgroundColor: webhookActive
                        ? isDark
                          ? '#30D158'
                          : '#34C759'
                        : isDark
                          ? '#FF9F0A'
                          : '#FF9500',
                    }}
                  />
                  <span>{webhookActive ? 'Webhook 实时' : 'Webhook 未订阅'}</span>
                </span>
              </Tooltip>
            </Flex>

            <Flex
              align="center"
              wrap="wrap"
              gap={6}
              style={{ fontSize: 12, color: token.colorTextSecondary }}
            >
              {loc?.apple_uid && (
                <Tooltip title={`Service ID: ${loc.service_id}`}>
                  <span className="font-mono">uId {loc.apple_uid}</span>
                </Tooltip>
              )}

              {daysLeft !== null && (
                <>
                  <span aria-hidden="true" style={{ opacity: 0.4 }}>·</span>
                  <span
                    style={{
                      color:
                        daysLeft <= 7
                          ? token.colorError
                          : daysLeft <= 30
                            ? token.colorWarning
                            : undefined,
                      fontWeight: daysLeft <= 30 ? 500 : undefined,
                    }}
                  >
                    令牌剩余 <span className="font-mono">{Math.max(daysLeft, 0)}</span> 天
                  </span>
                </>
              )}

              {overview && overview.license_expire_days > 0 && (
                <>
                  <span aria-hidden="true" style={{ opacity: 0.4 }}>·</span>
                  <span>
                    满 <span className="font-mono">{overview.license_expire_days}</span> 天自动回收
                  </span>
                </>
              )}

              {loc?.last_sync_at && (
                <>
                  <span aria-hidden="true" style={{ opacity: 0.4 }}>·</span>
                  <span>
                    上次同步 <span className="font-mono">{formatTime(loc.last_sync_at)}</span>
                  </span>
                </>
              )}
            </Flex>
          </div>

          {/* 右侧：克制的数字摘要 + 固定对齐的操作区 */}
          <Flex align="center" wrap="wrap" gap={12}>
            <Flex
              align="center"
              gap={14}
              style={{
                padding: '4px 12px',
                borderRadius: 10,
                background: token.colorFillTertiary,
              }}
            >
              <Space size={5} align="baseline">
                <Text type="secondary" style={{ fontSize: 12 }}>
                  处理中
                </Text>
                <Text
                  strong
                  className="font-mono"
                  style={{
                    fontSize: 14,
                    color: activeCount > 0 ? token.colorPrimary : token.colorText,
                  }}
                >
                  {activeCount}
                </Text>
              </Space>

              <Space size={5} align="baseline">
                <Text type="secondary" style={{ fontSize: 12 }}>
                  就绪/已装
                </Text>
                <Text
                  strong
                  className="font-mono"
                  style={{
                    fontSize: 14,
                    color: isDark ? '#30D158' : '#1D7A36',
                  }}
                >
                  {readyCount}
                </Text>
              </Space>

              <Space size={5} align="baseline">
                <Text type="secondary" style={{ fontSize: 12 }}>
                  失败
                </Text>
                <Text
                  strong
                  className="font-mono"
                  style={{
                    fontSize: 14,
                    color: failedCount > 0 ? token.colorError : token.colorTextSecondary,
                  }}
                >
                  {failedCount}
                </Text>
              </Space>
            </Flex>

            {!isMobile && <Divider type="vertical" style={{ margin: 0, height: 20 }} />}

            <Space size={8} wrap align="center">
              <Tooltip title="每 5 秒自动刷新任务与许可状态">
                <Space size={5} align="center">
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    实时
                  </Text>
                  <Switch
                    size="small"
                    checked={autoRefresh}
                    onChange={onAutoRefreshChange}
                    aria-label="开启或暂停 5 秒自动刷新"
                  />
                </Space>
              </Tooltip>

              <Button
                icon={<PlusOutlined />}
                onClick={onOpenAssignModal}
                disabled={!overview?.vpp_enabled}
              >
                手动分配
              </Button>

              <Button
                type="primary"
                icon={<CloudSyncOutlined />}
                loading={syncing}
                disabled={!overview?.vpp_enabled}
                onClick={onSync}
              >
                同步资产
              </Button>

              <Tooltip title="立即刷新">
                <Button
                  icon={<ReloadOutlined />}
                  aria-label="立即刷新"
                  loading={loading}
                  onClick={onRefresh}
                />
              </Tooltip>
            </Space>
          </Flex>
        </Flex>
      </div>
    </div>
  )
}
