import { useState, type ReactNode } from 'react'
import { Button, Flex, Grid, Input, Select } from 'antd'
import { SearchOutlined } from '@ant-design/icons'

interface DeviceFilterBarProps {
  erpStatus: string
  reportFilter: string
  onSearch: (query: string) => void
  onErpStatusChange: (status: string) => void
  onReportFilterChange: (value: string) => void
  extra?: ReactNode
}

const ERP_STATUS_OPTIONS = [
  { value: '', label: '全部同步状态' },
  { value: 'synced', label: '已同步' },
  { value: 'pending', label: '待同步' },
  { value: 'failed', label: '同步失败' },
]

const REPORT_FILTER_OPTIONS = [
  { value: '', label: '全部报告状态' },
  { value: 'true', label: '有报告' },
  { value: 'false', label: '无报告' },
]

export function DeviceFilterBar({
  erpStatus,
  reportFilter,
  onSearch,
  onErpStatusChange,
  onReportFilterChange,
  extra,
}: DeviceFilterBarProps) {
  const [searchInput, setSearchInput] = useState('')
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.md

  const triggerSearch = () => {
    onSearch(searchInput.trim())
  }

  if (isMobile) {
    return (
      <Flex vertical gap={8}>
        <Flex gap={8} align="center">
          <Input
            allowClear
            size="middle"
            prefix={<SearchOutlined />}
            placeholder="搜索 IMEI / SN / 机型 / SKU"
            value={searchInput}
            onChange={(e) => {
              const val = e.target.value
              setSearchInput(val)
              if (!val) onSearch('')
            }}
            onPressEnter={triggerSearch}
            style={{ flex: 1, minWidth: 0 }}
          />
          <Button type="primary" icon={<SearchOutlined />} onClick={triggerSearch}>
            查询
          </Button>
        </Flex>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <Select
            aria-label="报告筛选"
            value={reportFilter}
            onChange={onReportFilterChange}
            style={{ width: '100%' }}
            options={REPORT_FILTER_OPTIONS}
          />
          <Select
            aria-label="ERP 同步状态"
            value={erpStatus}
            onChange={onErpStatusChange}
            style={{ width: '100%' }}
            options={ERP_STATUS_OPTIONS}
          />
        </div>

        {extra && (
          <Flex justify="space-between" align="center" wrap="wrap" gap={8}>
            {extra}
          </Flex>
        )}
      </Flex>
    )
  }

  return (
    <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
      <Flex gap={10} wrap="wrap" align="center" style={{ flex: '1 1 320px', minWidth: 0 }}>
        <Input
          allowClear
          size="middle"
          prefix={<SearchOutlined />}
          placeholder="搜索 IMEI / SN / 机型 / SKU"
          value={searchInput}
          onChange={(e) => {
            const val = e.target.value
            setSearchInput(val)
            if (!val) onSearch('')
          }}
          onPressEnter={triggerSearch}
          style={{ flex: '1 1 200px', maxWidth: 340, minWidth: 0 }}
        />
        <Select
          aria-label="报告筛选"
          value={reportFilter}
          onChange={onReportFilterChange}
          style={{ width: 136 }}
          options={REPORT_FILTER_OPTIONS}
        />
        <Select
          aria-label="ERP 同步状态"
          value={erpStatus}
          onChange={onErpStatusChange}
          style={{ width: 140 }}
          options={ERP_STATUS_OPTIONS}
        />
        <Button type="primary" icon={<SearchOutlined />} onClick={triggerSearch}>
          查询
        </Button>
      </Flex>
      {extra && <Flex align="center" gap={8}>{extra}</Flex>}
    </Flex>
  )
}
