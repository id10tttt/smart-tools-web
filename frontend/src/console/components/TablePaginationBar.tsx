import { useEffect, useState } from 'react'
import {
  Button,
  Divider,
  Flex,
  Grid,
  InputNumber,
  Pagination,
  Select,
  Space,
  Typography,
  theme,
} from 'antd'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'

const { Text } = Typography

const PRESET_PAGE_SIZES = [20, 50, 80, 100, 200]

export interface TablePaginationBarProps {
  page: number
  limit: number
  total: number
  totalPages: number
  loading?: boolean
  maxLimit?: number
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
}

export function TablePaginationBar({
  page,
  limit,
  total,
  totalPages,
  loading = false,
  maxLimit = 200,
  onPageChange,
  onLimitChange,
}: TablePaginationBarProps) {
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.md

  const safeTotalPages = Math.max(1, totalPages || (total > 0 ? Math.ceil(total / limit) : 1))
  const safePage = Math.min(Math.max(1, page), safeTotalPages)

  const [limitDraft, setLimitDraft] = useState<number | null>(limit)
  const [jumpDraft, setJumpDraft] = useState<number | null>(null)

  useEffect(() => {
    setLimitDraft(limit)
  }, [limit])

  const rangeStart = total === 0 ? 0 : (safePage - 1) * limit + 1
  const rangeEnd = total === 0 ? 0 : Math.min(safePage * limit, total)

  const commitLimit = () => {
    if (limitDraft == null || !Number.isFinite(limitDraft)) {
      setLimitDraft(limit)
      return
    }
    const clamped = Math.min(maxLimit, Math.max(1, Math.round(limitDraft)))
    setLimitDraft(clamped)
    if (clamped !== limit) {
      onLimitChange(clamped)
    }
  }

  const commitJump = () => {
    if (jumpDraft == null || !Number.isFinite(jumpDraft)) {
      setJumpDraft(null)
      return
    }
    const target = Math.min(safeTotalPages, Math.max(1, Math.round(jumpDraft)))
    setJumpDraft(null)
    if (target !== safePage) {
      onPageChange(target)
    }
  }

  const presetOptions = PRESET_PAGE_SIZES.filter((size) => size <= maxLimit).map((size) => ({
    value: size,
    label: `${size} 条/页`,
  }))
  if (!presetOptions.some((opt) => opt.value === limit)) {
    presetOptions.push({ value: limit, label: `${limit} 条/页 (自定义)` })
    presetOptions.sort((a, b) => a.value - b.value)
  }

  if (isMobile) {
    return (
      <Flex
        vertical
        gap={10}
        style={{
          padding: '12px',
          borderTop: `1px solid ${token.colorBorderSecondary}`,
          background: token.colorBgContainer,
          borderBottomLeftRadius: token.borderRadiusLG,
          borderBottomRightRadius: token.borderRadiusLG,
        }}
      >
        <Flex justify="space-between" align="center" gap={8}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            共{' '}
            <Text strong className="font-mono" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {total.toLocaleString()}
            </Text>{' '}
            条 · 第{' '}
            <Text strong className="font-mono">
              {total === 0 ? 0 : safePage}/{total === 0 ? 0 : safeTotalPages}
            </Text>{' '}
            页
          </Text>

          <Select
            size="small"
            value={limit}
            disabled={loading}
            options={presetOptions}
            aria-label="选择每页显示条数"
            style={{ width: 96 }}
            onChange={(val) => onLimitChange(val)}
          />
        </Flex>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <Button
            icon={<LeftOutlined />}
            disabled={loading || safePage <= 1 || total === 0}
            onClick={() => onPageChange(safePage - 1)}
            style={{ height: 38 }}
          >
            上一页
          </Button>
          <Button
            icon={<RightOutlined />}
            iconPlacement="end"
            disabled={loading || safePage >= safeTotalPages || total === 0}
            onClick={() => onPageChange(safePage + 1)}
            style={{ height: 38 }}
          >
            下一页
          </Button>
        </div>
      </Flex>
    )
  }

  return (
    <Flex
      justify="space-between"
      align="center"
      wrap="wrap"
      gap={12}
      style={{
        padding: '12px 16px',
        borderTop: `1px solid ${token.colorBorderSecondary}`,
        background: token.colorBgContainer,
        borderBottomLeftRadius: token.borderRadiusLG,
        borderBottomRightRadius: token.borderRadiusLG,
      }}
    >
      {/* 左侧：总条数、当前区间、当前页 / 总页数 */}
      <Flex align="center" wrap="wrap" gap={8}>
        <Text type="secondary" style={{ fontSize: 13 }}>
          共{' '}
          <Text strong className="font-mono" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {total.toLocaleString()}
          </Text>{' '}
          条
        </Text>

        {total > 0 && (
          <Text
            type="secondary"
            className="font-mono"
            style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}
          >
            ({rangeStart}–{rangeEnd})
          </Text>
        )}

        <Divider type="vertical" style={{ margin: '0 2px' }} />

        <span
          className="font-mono"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '2px 10px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 600,
            fontVariantNumeric: 'tabular-nums',
            background: token.colorFillSecondary,
            color: token.colorText,
            border: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          第 {total === 0 ? 0 : safePage} / {total === 0 ? 0 : safeTotalPages} 页
        </span>
      </Flex>

      {/* 右侧：上一页 / 页码 / 下一页 + 快速跳转 + 每页条数（预设 + 手动输入） */}
      <Flex align="center" wrap="wrap" gap={10}>
        <Space size={6} align="center">
          <Button
            size="small"
            icon={<LeftOutlined />}
            disabled={loading || safePage <= 1 || total === 0}
            onClick={() => onPageChange(safePage - 1)}
          >
            上一页
          </Button>

          <Pagination
            size="small"
            current={safePage}
            pageSize={limit}
            total={total}
            disabled={loading}
            showSizeChanger={false}
            showQuickJumper={false}
            showLessItems
            itemRender={(_, type, originalElement) => {
              if (type === 'prev' || type === 'next') return null
              return originalElement
            }}
            onChange={(nextPage) => onPageChange(nextPage)}
          />

          <Button
            size="small"
            icon={<RightOutlined />}
            iconPlacement="end"
            disabled={loading || safePage >= safeTotalPages || total === 0}
            onClick={() => onPageChange(safePage + 1)}
          >
            下一页
          </Button>
        </Space>

        <Divider type="vertical" style={{ margin: '0 2px' }} />

        <Space size={6} align="center">
          <Text type="secondary" style={{ fontSize: 12 }}>
            跳至
          </Text>
          <InputNumber
            size="small"
            min={1}
            max={safeTotalPages}
            precision={0}
            value={jumpDraft}
            placeholder={String(safePage)}
            disabled={loading || total === 0}
            aria-label="跳转到指定页码"
            style={{ width: 64 }}
            onChange={(val) => setJumpDraft(typeof val === 'number' ? val : null)}
            onPressEnter={commitJump}
            onBlur={commitJump}
          />
          <Text type="secondary" style={{ fontSize: 12 }}>
            页
          </Text>
        </Space>

        <Divider type="vertical" style={{ margin: '0 2px' }} />

        <Space size={6} align="center">
          <Text type="secondary" style={{ fontSize: 12 }}>
            每页
          </Text>
          <Select
            size="small"
            value={limit}
            disabled={loading}
            options={presetOptions}
            aria-label="选择每页显示条数"
            style={{ width: 108 }}
            onChange={(val) => onLimitChange(val)}
          />
          <InputNumber
            size="small"
            min={1}
            max={maxLimit}
            precision={0}
            value={limitDraft}
            disabled={loading}
            aria-label="手动输入每页显示条数"
            style={{ width: 68 }}
            onChange={(val) => setLimitDraft(typeof val === 'number' ? val : null)}
            onPressEnter={commitLimit}
            onBlur={commitLimit}
          />
          <Text type="secondary" style={{ fontSize: 12 }}>
            条
          </Text>
        </Space>
      </Flex>
    </Flex>
  )
}
