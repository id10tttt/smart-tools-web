import { useState, type ReactNode } from 'react'
import { Button, Flex, Input, Select } from 'antd'
import { SearchOutlined } from '@ant-design/icons'

interface DeviceFilterBarProps {
  erpStatus: string
  onSearch: (query: string) => void
  onErpStatusChange: (status: string) => void
  extra?: ReactNode
}

const ERP_STATUS_OPTIONS = [
  { value: '', label: '全部同步状态' },
  { value: 'synced', label: '已同步' },
  { value: 'pending', label: '待同步' },
  { value: 'failed', label: '同步失败' },
]

export function DeviceFilterBar({
  erpStatus,
  onSearch,
  onErpStatusChange,
  extra,
}: DeviceFilterBarProps) {
  const [searchInput, setSearchInput] = useState('')

  const triggerSearch = () => {
    onSearch(searchInput.trim())
  }

  return (
    <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
      <Flex gap={10} wrap="wrap" align="center" style={{ flex: '1 1 320px' }}>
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
          style={{ flex: '1 1 220px', maxWidth: 380 }}
        />
        <Select
          aria-label="ERP 同步状态"
          value={erpStatus}
          onChange={onErpStatusChange}
          style={{ width: 148 }}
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
