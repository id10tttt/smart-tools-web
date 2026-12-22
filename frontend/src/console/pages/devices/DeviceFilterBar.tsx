import { useState } from 'react'
import { Button, Card, Flex, Input, Select } from 'antd'
import { SearchOutlined } from '@ant-design/icons'

interface DeviceFilterBarProps {
  erpStatus: string
  onSearch: (query: string) => void
  onErpStatusChange: (status: string) => void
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
}: DeviceFilterBarProps) {
  const [searchInput, setSearchInput] = useState('')

  const triggerSearch = () => {
    onSearch(searchInput.trim())
  }

  return (
    <Card size="small">
      <Flex gap={12} wrap="wrap" align="center">
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="搜索 IMEI / SN / 机型 / SKU"
          value={searchInput}
          onChange={(e) => {
            const val = e.target.value
            setSearchInput(val)
            if (!val) onSearch('')
          }}
          onPressEnter={triggerSearch}
          style={{ flex: '1 1 240px', maxWidth: 420 }}
        />
        <Select
          aria-label="ERP 同步状态"
          value={erpStatus}
          onChange={onErpStatusChange}
          style={{ width: 160 }}
          options={ERP_STATUS_OPTIONS}
        />
        <Button type="primary" icon={<SearchOutlined />} onClick={triggerSearch}>
          查询
        </Button>
      </Flex>
    </Card>
  )
}
