import { useState } from 'react'
import {
  App as AntdApp,
  Button,
  Drawer,
  Empty,
  Flex,
  Form,
  Grid,
  Input,
  Progress,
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
import {
  CheckCircleOutlined,
  CloudSyncOutlined,
  EditOutlined,
  LinkOutlined,
  ReloadOutlined,
  StopOutlined,
} from '@ant-design/icons'
import { isUnauthorizedError } from '../../api/client'
import { updateVppApp, type VppAppItem } from '../../api/vpp'
import { DataTableShell } from '../../components/DataTableShell'
import { formatTime } from '../../utils/format'

const { Text } = Typography

const UNLIMITED_QUOTA_THRESHOLD = 2147483647

function isUnlimitedQuota(availableCount: number): boolean {
  return availableCount <= 0 || availableCount >= UNLIMITED_QUOTA_THRESHOLD
}

function formatCompactUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl)
    const segments = parsed.pathname.split('/').filter(Boolean)
    const filename = segments[segments.length - 1]
    if (filename) {
      return `${parsed.hostname}/…/${filename}`
    }
    return parsed.hostname
  } catch {
    return rawUrl
  }
}

interface VppAppsTabProps {
  apps: VppAppItem[]
  loading: boolean
  syncing: boolean
  vppEnabled: boolean
  lastSyncAt?: string | null
  error: string | null
  onSync: () => void
  onRefresh: () => void
  onUpdated: () => void
}

export function VppAppsTab({
  apps,
  loading,
  syncing,
  vppEnabled,
  lastSyncAt,
  error,
  onSync,
  onRefresh,
  onUpdated,
}: VppAppsTabProps) {
  const { message } = AntdApp.useApp()
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isCompact = !screens.md

  const [editing, setEditing] = useState<VppAppItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm()

  const packageUrlValue = Form.useWatch('package_url', form) as string | undefined
  const isManifest = Boolean(packageUrlValue?.trim().toLowerCase().endsWith('.json'))

  const openEditor = (app: VppAppItem) => {
    setEditing(app)
    form.setFieldsValue({
      name: app.name,
      active: app.active,
      bundle_id: app.bundle_id ?? '',
      package_url: app.package_url ?? '',
      package_version: app.package_version ?? '',
      package_sha256: app.package_sha256 ?? '',
    })
  }

  const handleSave = async () => {
    if (!editing) return
    const values = await form.validateFields()
    setSaving(true)
    try {
      await updateVppApp(editing.id, {
        name: values.name,
        active: values.active,
        bundle_id: values.bundle_id,
        package_url: values.package_url,
        package_version: isManifest ? '' : values.package_version,
        package_sha256: isManifest ? '' : values.package_sha256,
      })
      message.success(`已更新应用「${values.name}」配置`)
      setEditing(null)
      onUpdated()
    } catch (err) {
      if (isUnauthorizedError(err)) return
      message.error(err instanceof Error ? err.message : '保存失败')
    } finally {
      setSaving(false)
    }
  }

  const columns: TableColumnsType<VppAppItem> = [
    {
      title: '应用名称 / App Store ID',
      key: 'name',
      width: 210,
      render: (_, app) => (
        <div>
          <Space size={6}>
            <Text strong>{app.name}</Text>
            {!app.active && (
              <Tag icon={<StopOutlined />} color="default" variant="filled" style={{ margin: 0 }}>
                已停用
              </Tag>
            )}
          </Space>
          <div>
            <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
              adamId: {app.adam_id} · {app.pricing_param}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: 'Bundle ID',
      dataIndex: 'bundle_id',
      key: 'bundle_id',
      width: 180,
      ellipsis: true,
      render: (val?: string | null) =>
        val ? (
          <Text className="font-mono" style={{ fontSize: 12 }}>
            {val}
          </Text>
        ) : (
          <Text type="secondary">未配置</Text>
        ),
    },
    {
      title: '许可配额',
      key: 'quota',
      width: 190,
      render: (_, app) => {
        if (isUnlimitedQuota(app.available_count)) {
          return (
            <Space size={8} align="center" wrap={false}>
              <Text className="font-mono" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                已用 <Text strong>{app.assigned_count}</Text>
              </Text>
              <Tag color="blue" variant="filled" style={{ margin: 0, fontSize: 11 }}>
                不限配额
              </Tag>
            </Space>
          )
        }
        const total = app.available_count + app.assigned_count
        const percent = total > 0 ? Math.round((app.assigned_count / total) * 100) : 0
        return (
          <div style={{ minWidth: 140 }}>
            <Space size={8} style={{ fontSize: 12 }}>
              <span className="font-mono">
                可用{' '}
                <Text strong type={app.available_count < 20 ? 'danger' : 'success'}>
                  {app.available_count.toLocaleString()}
                </Text>
              </span>
              <span className="font-mono">已用 {app.assigned_count.toLocaleString()}</span>
            </Space>
            <Progress
              percent={percent}
              size="small"
              showInfo={false}
              status={percent >= 90 ? 'exception' : 'active'}
              style={{ marginBottom: 0, marginTop: 2 }}
            />
          </div>
        )
      },
    },
    {
      title: '能力标识',
      key: 'caps',
      width: 186,
      render: (_, app) => (
        <Space size={6} wrap={false}>
          <Tag
            icon={app.device_assignable ? <CheckCircleOutlined /> : <StopOutlined />}
            color={app.device_assignable ? 'success' : 'default'}
            variant="filled"
            style={{ margin: 0 }}
          >
            设备分配
          </Tag>
          <Tag
            color={app.revocable ? 'blue' : 'default'}
            variant="filled"
            style={{ margin: 0 }}
          >
            {app.revocable ? '可回收' : '不可回收'}
          </Tag>
        </Space>
      ),
    },
    {
      title: '正式包地址 / 模式',
      key: 'package',
      render: (_, app) => (
        <div style={{ minWidth: 0 }}>
          <Space size={6} align="center" wrap={false}>
            <Tag
              icon={<LinkOutlined />}
              color={
                app.package_mode === 'manifest'
                  ? 'cyan'
                  : app.package_mode === 'direct'
                    ? 'blue'
                    : 'default'
              }
              variant="filled"
              style={{ margin: 0, flexShrink: 0 }}
            >
              {app.package_mode === 'manifest'
                ? 'JSON 清单'
                : app.package_mode === 'direct'
                  ? `直链 v${app.package_version || '?'}`
                  : '未配置'}
            </Tag>
          </Space>
          {app.package_url && (
            <div style={{ marginTop: 2 }}>
              <Tooltip title={app.package_url}>
                <Text
                  copyable={{ text: app.package_url }}
                  type="secondary"
                  className="font-mono"
                  style={{ fontSize: 11 }}
                >
                  {formatCompactUrl(app.package_url)}
                </Text>
              </Tooltip>
            </div>
          )}
        </div>
      ),
    },
    {
      title: '同步时间',
      dataIndex: 'last_sync_at',
      key: 'last_sync_at',
      width: 154,
      render: (val?: string | null) => (
        <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
          {formatTime(val)}
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 88,
      align: 'right',
      render: (_, app) => (
        <Button size="small" icon={<EditOutlined />} onClick={() => openEditor(app)}>
          配置
        </Button>
      ),
    },
  ]

  return (
    <>
      <DataTableShell
        error={error}
        toolbar={
          <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
            <Space size={10} wrap align="center">
              <Text type="secondary" style={{ fontSize: 13 }}>
                共 <Text strong className="font-mono">{apps.length}</Text> 个应用资产
              </Text>
              {lastSyncAt && (
                <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
                  上次同步 {formatTime(lastSyncAt)}
                </Text>
              )}
            </Space>

            <Space size={8} align="center">
              <Button
                type="primary"
                icon={<CloudSyncOutlined />}
                loading={syncing}
                disabled={!vppEnabled}
                onClick={onSync}
              >
                同步资产
              </Button>
              <Tooltip title="刷新列表">
                <Button
                  icon={<ReloadOutlined />}
                  aria-label="刷新列表"
                  loading={loading}
                  onClick={onRefresh}
                />
              </Tooltip>
            </Space>
          </Flex>
        }
        pagination={
          apps.length > 20
            ? {
                page: 1,
                limit: Math.max(apps.length, 20),
                total: apps.length,
                totalPages: 1,
                loading,
                onPageChange: () => {},
                onLimitChange: () => {},
              }
            : undefined
        }
      >
        {(bodyHeight, isMobile) =>
          isMobile ? (
            <Spin spinning={loading}>
              {apps.length === 0 ? (
                <div style={{ padding: '36px 16px' }}>
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="暂无同步的应用资产，请先点击「同步资产」"
                  />
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {apps.map((app, idx) => (
                    <div
                      key={app.id}
                      style={{
                        padding: '12px 14px',
                        borderBottom:
                          idx < apps.length - 1
                            ? `1px solid ${token.colorBorderSecondary}`
                            : undefined,
                      }}
                    >
                      <Flex justify="space-between" align="flex-start" gap={8}>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <Space size={6} wrap>
                            <Text strong>{app.name}</Text>
                            {!app.active && (
                              <Tag icon={<StopOutlined />} color="default" variant="filled" style={{ margin: 0 }}>
                                已停用
                              </Tag>
                            )}
                          </Space>
                          <div>
                            <Text type="secondary" className="font-mono" style={{ fontSize: 11 }}>
                              adamId: {app.adam_id} · {app.bundle_id || '未配置 Bundle ID'}
                            </Text>
                          </div>
                        </div>
                        <Button size="small" icon={<EditOutlined />} onClick={() => openEditor(app)}>
                          配置
                        </Button>
                      </Flex>

                      <Flex justify="space-between" align="center" wrap="wrap" gap={6} style={{ marginTop: 8 }}>
                        <Text className="font-mono" style={{ fontSize: 12 }}>
                          {isUnlimitedQuota(app.available_count)
                            ? `已用 ${app.assigned_count} 台（不限配额）`
                            : `可用 ${app.available_count.toLocaleString()} / 已用 ${app.assigned_count.toLocaleString()}`}
                        </Text>
                        <Tag
                          icon={<LinkOutlined />}
                          color={
                            app.package_mode === 'manifest'
                              ? 'cyan'
                              : app.package_mode === 'direct'
                                ? 'blue'
                                : 'default'
                          }
                          variant="filled"
                          style={{ margin: 0 }}
                        >
                          {app.package_mode === 'manifest'
                            ? 'JSON 清单'
                            : app.package_mode === 'direct'
                              ? `直链 v${app.package_version || '?'}`
                              : '未配置包'}
                        </Tag>
                      </Flex>
                    </div>
                  ))}
                </div>
              )}
            </Spin>
          ) : (
            <Table<VppAppItem>
              rowKey="id"
              size="small"
              columns={columns}
              dataSource={apps}
              loading={loading}
              pagination={false}
              scroll={bodyHeight !== undefined ? { x: 1080, y: bodyHeight } : { x: 1080 }}
              locale={{ emptyText: '暂无同步的应用资产，请点击右上角「同步资产」' }}
            />
          )
        }
      </DataTableShell>

      <Drawer
        title={editing ? `配置应用 · ${editing.name}` : '配置应用'}
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        width={isCompact ? '100%' : 460}
        extra={
          <Space>
            <Button onClick={() => setEditing(null)}>取消</Button>
            <Button type="primary" loading={saving} onClick={() => void handleSave()}>
              保存
            </Button>
          </Space>
        }
      >
        <Form form={form} layout="vertical" requiredMark="optional">
          <Form.Item
            name="name"
            label="显示名称"
            rules={[{ required: true, message: '请输入应用名称' }]}
          >
            <Input placeholder="例如：Giggle Check" />
          </Form.Item>

          <Form.Item name="active" label="启用分发" valuePropName="checked">
            <Switch />
          </Form.Item>

          <Form.Item name="bundle_id" label="Bundle ID">
            <Input className="font-mono" placeholder="com.giggle.check" />
          </Form.Item>

          <Form.Item
            name="package_url"
            label="正式包清单或下载地址（HTTPS）"
            extra={
              isManifest
                ? '清单模式：版本号和 SHA-256 自动解析'
                : '支持 .json 清单或 .ipa / .zip 链接'
            }
            rules={[
              {
                validator: (_, val?: string) => {
                  if (!val || !val.trim()) return Promise.resolve()
                  if (!val.trim().startsWith('https://')) {
                    return Promise.reject(new Error('地址必须以 https:// 开头'))
                  }
                  return Promise.resolve()
                },
              },
            ]}
          >
            <Input className="font-mono" placeholder="https://cdn.example.com/giggle-check/manifest.json" />
          </Form.Item>

          {!isManifest && (
            <>
              <Form.Item name="package_version" label="直链包版本">
                <Input className="font-mono" placeholder="1.0.0" />
              </Form.Item>
              <Form.Item
                name="package_sha256"
                label="直链包 SHA-256（64 位十六进制）"
                rules={[
                  {
                    validator: (_, val?: string) => {
                      if (!val || !val.trim()) return Promise.resolve()
                      if (!/^[0-9a-fA-F]{64}$/.test(val.trim())) {
                        return Promise.reject(new Error('SHA-256 必须为 64 位十六进制字符串'))
                      }
                      return Promise.resolve()
                    },
                  },
                ]}
              >
                <Input className="font-mono" placeholder="64 位十六进制" />
              </Form.Item>
            </>
          )}
        </Form>
      </Drawer>
    </>
  )
}
