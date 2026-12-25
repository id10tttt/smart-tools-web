import {
  Alert,
  Badge,
  Button,
  Dropdown,
  Flex,
  Space,
  Switch,
  Tag,
  Tooltip,
  Typography,
  theme,
} from 'antd'
import {
  ApiOutlined,
  AppleOutlined,
  CloudSyncOutlined,
  DownOutlined,
  PlusOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  WarningOutlined,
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
  onSync: (adoptExisting: boolean) => void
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
          message="VPP 令牌尚未配置：请在后端 .env 设置 VPP_TOKEN_FILE（指向挂载的 .vpptoken）与 VPP_WEBHOOK_SECRET 后重启服务。"
        />
      )}

      {daysLeft !== null && daysLeft <= 30 && (
        <Alert
          type={daysLeft <= 7 ? 'error' : 'warning'}
          showIcon
          banner
          message={
            daysLeft <= 0
              ? 'Apple 内容令牌已过期，请立即在 Apple Business Manager 重新下载 .vpptoken 并替换文件。'
              : `Apple 内容令牌将在 ${daysLeft} 天后到期（${formatTime(loc?.token_expires_at)}），请及时续期替换 .vpptoken 文件。`
          }
        />
      )}

      <div
        style={{
          background: token.colorBgContainer,
          border: `1px solid ${token.colorBorderSecondary}`,
          borderRadius: token.borderRadiusLG,
          padding: '10px 14px',
        }}
      >
        <Flex justify="space-between" align="center" wrap="wrap" gap={12}>
          <Space size={10} wrap align="center">
            <Space size={6} align="center">
              <AppleOutlined style={{ fontSize: 16, color: token.colorText }} />
              <Text strong style={{ fontSize: 14 }}>
                {loc?.organization_name || 'Apple VPP 分发服务'}
              </Text>
            </Space>

            {loc?.apple_uid && (
              <Tooltip title={`Service ID: ${loc.service_id}`}>
                <Tag variant="filled" style={{ margin: 0 }} className="font-mono">
                  uId {loc.apple_uid}
                </Tag>
              </Tooltip>
            )}

            <Tooltip
              title={
                loc?.webhook_url
                  ? `回调地址：${loc.webhook_url}（已订阅：${loc.subscribed_notifications.join(', ') || '无'}）`
                  : `未向 Apple 注册 Webhook（目标：${overview?.configured_webhook_url || '未配置'}）`
              }
            >
              <Tag
                icon={<ApiOutlined />}
                color={webhookActive ? 'success' : 'warning'}
                variant="filled"
                style={{ margin: 0 }}
              >
                <Badge
                  status={webhookActive ? 'processing' : 'warning'}
                  style={{ marginInlineEnd: 4 }}
                />
                {webhookActive ? 'Webhook 实时推送' : 'Webhook 未订阅'}
              </Tag>
            </Tooltip>

            {daysLeft !== null && (
              <Tag
                icon={daysLeft <= 30 ? <WarningOutlined /> : <SafetyCertificateOutlined />}
                color={daysLeft <= 7 ? 'error' : daysLeft <= 30 ? 'warning' : 'default'}
                variant="filled"
                style={{ margin: 0 }}
              >
                令牌剩余 <span className="font-mono">{Math.max(daysLeft, 0)}</span> 天
              </Tag>
            )}

            {overview && overview.license_expire_days > 0 && (
              <Tag variant="filled" style={{ margin: 0 }}>
                满 <span className="font-mono">{overview.license_expire_days}</span> 天自动回收
              </Tag>
            )}

            <Space size={6} align="center">
              <Tag color={activeCount > 0 ? 'processing' : 'default'} variant="filled" style={{ margin: 0 }}>
                处理中 <span className="font-mono">{activeCount}</span>
              </Tag>
              <Tag color="success" variant="filled" style={{ margin: 0 }}>
                就绪/已装 <span className="font-mono">{readyCount}</span>
              </Tag>
              <Tag color={failedCount > 0 ? 'error' : 'default'} variant="filled" style={{ margin: 0 }}>
                失败 <span className="font-mono">{failedCount}</span>
              </Tag>
            </Space>

            {loc?.last_sync_at && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                上次同步 <span className="font-mono">{formatTime(loc.last_sync_at)}</span>
              </Text>
            )}
          </Space>

          <Space size={8} wrap align="center">
            <Tooltip title="每 5 秒自动刷新任务与许可状态">
              <Space size={4} align="center">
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
              size="small"
              icon={<PlusOutlined />}
              onClick={onOpenAssignModal}
              disabled={!overview?.vpp_enabled}
            >
              手动分配
            </Button>

            <Space.Compact size="small">
              <Button
                type="primary"
                icon={<CloudSyncOutlined />}
                loading={syncing}
                disabled={!overview?.vpp_enabled}
                onClick={() => onSync(false)}
              >
                同步资产
              </Button>
              <Dropdown
                disabled={!overview?.vpp_enabled || syncing}
                menu={{
                  items: [
                    {
                      key: 'adopt',
                      label: '接管原服务 ID 并同步（从旧 ERP 迁移）',
                      onClick: () => onSync(true),
                    },
                  ],
                }}
                placement="bottomRight"
              >
                <Button type="primary" icon={<DownOutlined />} aria-label="更多同步选项" />
              </Dropdown>
            </Space.Compact>

            <Tooltip title="立即刷新">
              <Button
                size="small"
                icon={<ReloadOutlined />}
                aria-label="立即刷新"
                loading={loading}
                onClick={onRefresh}
              />
            </Tooltip>
          </Space>
        </Flex>
      </div>
    </div>
  )
}
