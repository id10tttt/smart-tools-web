import { useMemo } from 'react'
import { Button, Card, Empty, Flex, Space, Spin, Tag, Typography, theme } from 'antd'
import {
  DownloadOutlined,
  FileDoneOutlined,
  PrinterOutlined,
  SyncOutlined,
} from '@ant-design/icons'
import {
  InspectionReportView,
  triggerInspectionReportPrint,
} from '../../../../components/InspectionReportView'
import { reportPageCopy } from '../../../../i18n/reportAndApi'
import { buildInspectionReportFromDetail } from '../../../../utils/inspectionReportHelpers'
import { downloadInspectionJson } from '../../../api/devices'
import type {
  DeviceInspectionSummary,
  DeviceListItem,
  InspectionDetail,
} from '../../../api/types'
import { ErpStatusBadge } from '../../../components/ErpStatusBadge'
import { formatTime } from '../../../utils/format'

const { Text } = Typography
const CONSOLE_LOCALE = 'zh-CN' as const

interface InspectionReportCardProps {
  device: DeviceListItem
  inspections: DeviceInspectionSummary[]
  selectedInspection: InspectionDetail | null
  loadingInspection: boolean
  retryingSync: boolean
  onSelectInspection: (uuid: string) => void
  onRetrySync: () => void
}

export function InspectionReportCard({
  device,
  inspections,
  selectedInspection,
  loadingInspection,
  retryingSync,
  onSelectInspection,
  onRetrySync,
}: InspectionReportCardProps) {
  const { token } = theme.useToken()

  const normalizedReport = useMemo(() => {
    if (!selectedInspection) return null
    return buildInspectionReportFromDetail(selectedInspection, device)
  }, [selectedInspection, device])

  const imei = device.imei || ''
  const sn = device.serial_number || ''

  return (
    <Card
      className="print:border-none print:shadow-none"
      styles={{ body: { padding: undefined } }}
      title={
        <Space size={8} className="print:hidden">
          <FileDoneOutlined />
          <span>质检报告</span>
          <Tag variant="filled">{inspections.length}</Tag>
        </Space>
      }
      extra={
        selectedInspection && (
          <Space className="print:hidden">
            <Button
              type="primary"
              size="small"
              icon={<DownloadOutlined />}
              onClick={() => void downloadInspectionJson(selectedInspection.uuid, device.imei)}
            >
              下载 JSON
            </Button>
            <Button
              size="small"
              icon={<PrinterOutlined />}
              onClick={() => triggerInspectionReportPrint(imei, sn, CONSOLE_LOCALE)}
            >
              打印 / PDF
            </Button>
          </Space>
        )
      }
    >
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        {inspections.length > 1 && (
          <Flex gap={8} wrap="wrap" className="print:hidden">
            {inspections.map((insp, idx) => (
              <Button
                key={insp.uuid}
                size="small"
                type={selectedInspection?.uuid === insp.uuid ? 'primary' : 'default'}
                onClick={() => onSelectInspection(insp.uuid)}
              >
                #{inspections.length - idx} · {insp.grade || '-'} · {formatTime(insp.completed_at)}
              </Button>
            ))}
          </Flex>
        )}

        {loadingInspection ? (
          <Flex justify="center" style={{ padding: 48 }} className="print:hidden">
            <Spin />
          </Flex>
        ) : !selectedInspection || !normalizedReport ? (
          <Empty description="暂无质检报告" className="print:hidden" />
        ) : (
          <>
            <Flex
              justify="space-between"
              align="center"
              wrap="wrap"
              gap={12}
              className="print:hidden"
              style={{
                padding: '10px 14px',
                borderRadius: token.borderRadius,
                background: token.colorFillQuaternary,
                border: `1px solid ${token.colorBorderSecondary}`,
              }}
            >
              <Space wrap size={12}>
                <Text type="secondary">ERP 同步：</Text>
                <ErpStatusBadge status={selectedInspection.erp_sync?.status} />
                {selectedInspection.erp_sync?.synced_at && (
                  <Text type="secondary" className="font-mono" style={{ fontSize: 12 }}>
                    {formatTime(selectedInspection.erp_sync.synced_at)}
                  </Text>
                )}
                {selectedInspection.erp_sync?.last_error && (
                  <Text type="danger" className="font-mono" style={{ fontSize: 12 }}>
                    {selectedInspection.erp_sync.last_error}
                  </Text>
                )}
              </Space>

              {selectedInspection.erp_sync && selectedInspection.erp_sync.status !== 'synced' && (
                <Button
                  size="small"
                  icon={<SyncOutlined spin={retryingSync} />}
                  loading={retryingSync}
                  onClick={onRetrySync}
                  className="print:hidden"
                >
                  重试同步
                </Button>
              )}
            </Flex>

            <InspectionReportView
              imei={imei}
              sn={sn}
              report={normalizedReport}
              copy={reportPageCopy[CONSOLE_LOCALE]}
              locale={CONSOLE_LOCALE}
              embedded
              showDeviceFields={false}
              showExportPdfButton={false}
            />
          </>
        )}
      </Space>
    </Card>
  )
}
