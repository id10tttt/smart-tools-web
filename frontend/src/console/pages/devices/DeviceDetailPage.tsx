import { useNavigate, useParams } from 'react-router-dom'
import { Alert, Button, Col, Flex, Row, Space, Spin } from 'antd'
import { ArrowLeftOutlined, ReloadOutlined } from '@ant-design/icons'
import { PageHeader } from '../../components/PageHeader'
import { useDeviceDetail } from '../../hooks/useDeviceDetail'
import { resolveDeviceDisplay } from '../../utils/deviceDisplay'
import { AttachmentsCard } from './components/AttachmentsCard'
import { DeviceSummaryCards } from './components/DeviceSummaryCards'
import { InspectionReportCard } from './components/InspectionReportCard'
import { LifecycleTimelineCard } from './components/LifecycleTimelineCard'

export function DeviceDetailPage() {
  const { uuid } = useParams<{ uuid: string }>()
  const navigate = useNavigate()
  const {
    device,
    timeline,
    inspections,
    attachments,
    selectedInspection,
    loadingInspection,
    retryingSync,
    loading,
    error,
    refresh,
    selectInspection,
    retrySync,
  } = useDeviceDetail(uuid)

  if (loading) {
    return (
      <Flex justify="center" align="center" style={{ minHeight: '50vh' }}>
        <Spin size="large" />
      </Flex>
    )
  }

  if (error || !device) {
    return (
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/console/devices')}>
          返回列表
        </Button>
        <Alert type="error" showIcon title={error || '设备不存在'} />
      </Space>
    )
  }

  const display = resolveDeviceDisplay(device)
  const specSummary = [display.marketingName, display.colorLabel, display.storageLabel, display.skuLabel]
    .filter((v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx)
    .join(' · ')

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        className="print:hidden"
        prefix={
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/console/devices')}>
            返回
          </Button>
        }
        title={<span className="font-mono">{device.imei || device.serial_number || device.uuid}</span>}
        subtitle={specSummary || undefined}
        extra={
          <Button icon={<ReloadOutlined />} onClick={() => void refresh()}>
            刷新
          </Button>
        }
      />

      <div className="print:hidden">
        <DeviceSummaryCards
          device={device}
          selectedInspection={selectedInspection}
          loadingInspection={loadingInspection}
        />
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16} className="print:!max-w-full print:!flex-[0_0_100%]">
          <InspectionReportCard
            device={device}
            inspections={inspections}
            selectedInspection={selectedInspection}
            loadingInspection={loadingInspection}
            retryingSync={retryingSync}
            onSelectInspection={(id) => void selectInspection(id)}
            onRetrySync={() => void retrySync()}
          />
        </Col>

        <Col xs={24} lg={8} className="print:hidden">
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <AttachmentsCard attachments={attachments} />
            <LifecycleTimelineCard timeline={timeline} />
          </Space>
        </Col>
      </Row>
    </Space>
  )
}
