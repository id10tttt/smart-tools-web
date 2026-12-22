import { useState } from 'react'
import { Button, Card, Flex, Input, Select } from 'antd'
import { FilterOutlined, SearchOutlined } from '@ant-design/icons'
import type { LogFilters } from '../../hooks/useRequestLogs'

interface RequestLogFilterBarProps {
  filters: LogFilters
  onApply: (next: LogFilters) => void
}

const METHOD_OPTIONS = [
  { value: '', label: '全部方法' },
  { value: 'POST', label: 'POST' },
  { value: 'GET', label: 'GET' },
  { value: 'DELETE', label: 'DELETE' },
]

const STATUS_OPTIONS = [
  { value: '', label: '全部状态码' },
  { value: '200', label: '200' },
  { value: '201', label: '201' },
  { value: '400', label: '400' },
  { value: '401', label: '401' },
  { value: '409', label: '409' },
  { value: '413', label: '413' },
  { value: '422', label: '422' },
  { value: '500', label: '500' },
]

export function RequestLogFilterBar({ filters, onApply }: RequestLogFilterBarProps) {
  const [imeiInput, setImeiInput] = useState(filters.imei)
  const [pathInput, setPathInput] = useState(filters.path)

  const submit = (overrides: Partial<LogFilters> = {}) => {
    onApply({
      imei: imeiInput.trim(),
      path: pathInput.trim(),
      method: filters.method,
      statusCode: filters.statusCode,
      ...overrides,
    })
  }

  return (
    <Card size="small">
      <Flex gap={12} wrap="wrap" align="center">
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="IMEI"
          value={imeiInput}
          onChange={(e) => setImeiInput(e.target.value)}
          onPressEnter={() => submit()}
          style={{ flex: '1 1 180px', maxWidth: 260 }}
        />
        <Input
          allowClear
          placeholder="请求路径"
          value={pathInput}
          onChange={(e) => setPathInput(e.target.value)}
          onPressEnter={() => submit()}
          style={{ flex: '1 1 180px', maxWidth: 280 }}
        />
        <Select
          aria-label="HTTP 方法"
          value={filters.method}
          onChange={(method) => submit({ method })}
          style={{ width: 120 }}
          options={METHOD_OPTIONS}
        />
        <Select
          aria-label="HTTP 状态码"
          value={filters.statusCode}
          onChange={(statusCode) => submit({ statusCode })}
          style={{ width: 130 }}
          options={STATUS_OPTIONS}
        />
        <Button type="primary" icon={<FilterOutlined />} onClick={() => submit()}>
          筛选
        </Button>
      </Flex>
    </Card>
  )
}
