import { useState, type ReactNode } from 'react'
import { Button, Flex, Grid, Input, Select } from 'antd'
import { FilterOutlined, SearchOutlined } from '@ant-design/icons'
import type { LogFilters } from '../../hooks/useRequestLogs'

interface RequestLogFilterBarProps {
  filters: LogFilters
  onApply: (next: LogFilters) => void
  extra?: ReactNode
}

const METHOD_OPTIONS = [
  { value: '', label: '全部方法' },
  { value: 'POST', label: 'POST' },
  { value: 'GET', label: 'GET' },
  { value: 'PATCH', label: 'PATCH' },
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

export function RequestLogFilterBar({ filters, onApply, extra }: RequestLogFilterBarProps) {
  const [imeiInput, setImeiInput] = useState(filters.imei)
  const [pathInput, setPathInput] = useState(filters.path)
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.md

  const submit = (overrides: Partial<LogFilters> = {}) => {
    onApply({
      imei: imeiInput.trim(),
      path: pathInput.trim(),
      method: filters.method,
      statusCode: filters.statusCode,
      ...overrides,
    })
  }

  if (isMobile) {
    return (
      <Flex vertical gap={8}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="IMEI"
            value={imeiInput}
            onChange={(e) => setImeiInput(e.target.value)}
            onPressEnter={() => submit()}
          />
          <Input
            allowClear
            placeholder="请求路径"
            value={pathInput}
            onChange={(e) => setPathInput(e.target.value)}
            onPressEnter={() => submit()}
          />
        </div>

        <Flex gap={8} align="center">
          <Select
            aria-label="HTTP 方法"
            value={filters.method}
            onChange={(method) => submit({ method })}
            style={{ flex: 1 }}
            options={METHOD_OPTIONS}
          />
          <Select
            aria-label="HTTP 状态码"
            value={filters.statusCode}
            onChange={(statusCode) => submit({ statusCode })}
            style={{ flex: 1 }}
            options={STATUS_OPTIONS}
          />
          <Button type="primary" icon={<FilterOutlined />} onClick={() => submit()}>
            筛选
          </Button>
        </Flex>

        {extra && (
          <Flex justify="space-between" align="center" gap={8}>
            {extra}
          </Flex>
        )}
      </Flex>
    )
  }

  return (
    <Flex justify="space-between" align="center" wrap="wrap" gap={10}>
      <Flex gap={10} wrap="wrap" align="center" style={{ flex: '1 1 360px', minWidth: 0 }}>
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="IMEI"
          value={imeiInput}
          onChange={(e) => setImeiInput(e.target.value)}
          onPressEnter={() => submit()}
          style={{ flex: '1 1 150px', maxWidth: 220, minWidth: 0 }}
        />
        <Input
          allowClear
          placeholder="请求路径"
          value={pathInput}
          onChange={(e) => setPathInput(e.target.value)}
          onPressEnter={() => submit()}
          style={{ flex: '1 1 150px', maxWidth: 240, minWidth: 0 }}
        />
        <Select
          aria-label="HTTP 方法"
          value={filters.method}
          onChange={(method) => submit({ method })}
          style={{ width: 112 }}
          options={METHOD_OPTIONS}
        />
        <Select
          aria-label="HTTP 状态码"
          value={filters.statusCode}
          onChange={(statusCode) => submit({ statusCode })}
          style={{ width: 122 }}
          options={STATUS_OPTIONS}
        />
        <Button type="primary" icon={<FilterOutlined />} onClick={() => submit()}>
          筛选
        </Button>
      </Flex>
      {extra && <Flex align="center" gap={8}>{extra}</Flex>}
    </Flex>
  )
}
