import type { ReactNode } from 'react'
import { Flex, Grid, Space, Typography, theme } from 'antd'

const { Title, Text } = Typography

interface PageHeaderProps {
  icon?: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  prefix?: ReactNode
  extra?: ReactNode
  className?: string
}

export function PageHeader({
  icon,
  title,
  subtitle,
  prefix,
  extra,
  className,
}: PageHeaderProps) {
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.sm

  return (
    <Flex
      justify="space-between"
      align="center"
      wrap="wrap"
      gap={10}
      className={className}
    >
      <Flex align="center" gap={10} style={{ minWidth: 0, flex: '1 1 200px' }}>
        {prefix && <div style={{ flexShrink: 0 }}>{prefix}</div>}
        {icon && (
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: token.borderRadius,
              background: token.colorPrimaryBg,
              color: token.colorPrimary,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            {icon}
          </div>
        )}
        <div style={{ minWidth: 0, flex: 1 }}>
          <Title
            level={4}
            style={{
              margin: 0,
              lineHeight: 1.3,
              fontSize: isMobile ? 16 : undefined,
              wordBreak: 'break-all',
            }}
          >
            {title}
          </Title>
          {subtitle && (
            <Text type="secondary" style={{ fontSize: 12, display: 'block', wordBreak: 'break-word' }}>
              {subtitle}
            </Text>
          )}
        </div>
      </Flex>

      {extra && <Space wrap>{extra}</Space>}
    </Flex>
  )
}
