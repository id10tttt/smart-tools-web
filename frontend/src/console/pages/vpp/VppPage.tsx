import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  App as AntdApp,
  Form,
  Input,
  Modal,
  Segmented,
  Select,
  Typography,
} from 'antd'
import {
  AppstoreOutlined,
  SafetyCertificateOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons'
import { isUnauthorizedError } from '../../api/client'
import {
  createVppAssignTask,
  getVppLocationOverview,
  listVppAdminApps,
  syncVppLocation,
  type VppAppItem,
  type VppLocationOverview,
} from '../../api/vpp'
import { VppAppsTab } from './VppAppsTab'
import { VppHeaderStrip } from './VppHeaderStrip'
import { VppLicensesTab } from './VppLicensesTab'
import { VppTasksTab } from './VppTasksTab'

const { Text } = Typography

type VppTabKey = 'tasks' | 'licenses' | 'apps'

export function VppPage() {
  const { message } = AntdApp.useApp()
  const [activeTab, setActiveTab] = useState<VppTabKey>('tasks')
  const [overview, setOverview] = useState<VppLocationOverview | null>(null)
  const [apps, setApps] = useState<VppAppItem[]>([])
  const [appsError, setAppsError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [refreshSignal, setRefreshSignal] = useState(0)

  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [assignSubmitting, setAssignSubmitting] = useState(false)
  const [assignForm] = Form.useForm()

  const appsById = useMemo(() => {
    const map: Record<number, VppAppItem> = {}
    for (const app of apps) map[app.id] = app
    return map
  }, [apps])

  const assignableApps = useMemo(
    () => apps.filter((a) => a.active && a.device_assignable),
    [apps]
  )

  const loadMeta = useCallback(async () => {
    setLoading(true)
    setAppsError(null)
    try {
      const [ov, appRes] = await Promise.all([getVppLocationOverview(), listVppAdminApps()])
      setOverview(ov)
      setApps(appRes.items)
    } catch (err) {
      if (isUnauthorizedError(err)) return
      setAppsError(err instanceof Error ? err.message : '加载 VPP 配置失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadMeta()
  }, [loadMeta])

  // 实时刷新：仅在页面可见且开启自动刷新时每 5 秒轮询
  useEffect(() => {
    if (!autoRefresh) return
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadMeta()
        setRefreshSignal((s) => s + 1)
      }
    }, 5000)
    return () => window.clearInterval(timer)
  }, [autoRefresh, loadMeta])

  const handleManualRefresh = () => {
    void loadMeta()
    setRefreshSignal((s) => s + 1)
  }

  const handleSync = async () => {
    setSyncing(true)
    try {
      const res = await syncVppLocation()
      message.success(
        `同步完成：共 ${res.assets_total} 个可分配应用（新增 ${res.created}，更新 ${res.updated}）`
      )
      handleManualRefresh()
    } catch (err) {
      if (isUnauthorizedError(err)) return
      message.error(err instanceof Error ? err.message : '同步 Apple 资产失败')
    } finally {
      setSyncing(false)
    }
  }

  const handleAssignSubmit = async () => {
    const values = await assignForm.validateFields()
    setAssignSubmitting(true)
    try {
      const reqKey =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `console-${Date.now()}-${Math.random().toString(16).slice(2)}`
      const task = await createVppAssignTask({
        app_id: values.app_id,
        serial_number: values.serial_number.trim().toUpperCase(),
        imei: values.imei?.trim() || undefined,
        request_key: reqKey,
        station_id: 'console-manual',
      })
      message.success(`已提交异步分配任务（${task.serial_number}），等待 Apple Webhook 确认`)
      setAssignModalOpen(false)
      assignForm.resetFields()
      setActiveTab('tasks')
      handleManualRefresh()
    } catch (err) {
      if (isUnauthorizedError(err)) return
      message.error(err instanceof Error ? err.message : '提交分配任务失败')
    } finally {
      setAssignSubmitting(false)
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        flex: 1,
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      <VppHeaderStrip
        overview={overview}
        loading={loading}
        syncing={syncing}
        autoRefresh={autoRefresh}
        onAutoRefreshChange={setAutoRefresh}
        onRefresh={handleManualRefresh}
        onSync={() => void handleSync()}
        onOpenAssignModal={() => {
          if (assignableApps.length === 1) {
            assignForm.setFieldValue('app_id', assignableApps[0].id)
          }
          setAssignModalOpen(true)
        }}
      />

      <div style={{ flexShrink: 0 }}>
        <Segmented
          value={activeTab}
          onChange={(val) => setActiveTab(val as VppTabKey)}
          options={[
            {
              value: 'tasks',
              icon: <UnorderedListOutlined />,
              label: '异步任务',
            },
            {
              value: 'licenses',
              icon: <SafetyCertificateOutlined />,
              label: '设备许可',
            },
            {
              value: 'apps',
              icon: <AppstoreOutlined />,
              label: `应用资产 (${apps.length})`,
            },
          ]}
        />
      </div>

      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        {activeTab === 'tasks' && (
          <VppTasksTab
            appsById={appsById}
            refreshSignal={refreshSignal}
            onMutated={handleManualRefresh}
          />
        )}
        {activeTab === 'licenses' && (
          <VppLicensesTab
            apps={apps}
            appsById={appsById}
            refreshSignal={refreshSignal}
            onMutated={handleManualRefresh}
          />
        )}
        {activeTab === 'apps' && (
          <VppAppsTab
            apps={apps}
            loading={loading}
            error={appsError}
            onUpdated={handleManualRefresh}
          />
        )}
      </div>

      <Modal
        title="手动分配 Apple 设备许可"
        open={assignModalOpen}
        onCancel={() => setAssignModalOpen(false)}
        onOk={() => void handleAssignSubmit()}
        confirmLoading={assignSubmitting}
        okText="提交异步分配"
        cancelText="取消"
        destroyOnClose
      >
        <Text type="secondary" style={{ display: 'block', marginBottom: 14, fontSize: 13 }}>
          任务会立即入队并由后台 Celery 异步调用 Apple，结果通过 Webhook 实时回写并经 Apple 核实。
        </Text>
        <Form form={assignForm} layout="vertical" requiredMark="optional">
          <Form.Item
            name="app_id"
            label="目标应用"
            rules={[{ required: true, message: '请选择要分配的应用' }]}
          >
            <Select
              placeholder="选择已同步且可分配的应用"
              options={assignableApps.map((a) => ({
                value: a.id,
                label: a.available_count > 0 ? `${a.name}（可用 ${a.available_count}）` : a.name,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="serial_number"
            label="设备序列号（Serial Number）"
            rules={[
              { required: true, message: '请输入设备序列号' },
              {
                pattern: /^[A-Za-z0-9]{8,20}$/,
                message: '设备序列号需为 8~20 位字母数字',
              },
            ]}
          >
            <Input className="font-mono" placeholder="例如：C02AB12CD34E" />
          </Form.Item>
          <Form.Item
            name="imei"
            label="设备 IMEI（可选）"
            rules={[
              {
                pattern: /^$|^[0-9]{15}$/,
                message: 'IMEI 必须是 15 位数字',
              },
            ]}
          >
            <Input className="font-mono" placeholder="15 位数字，选填" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
