import type { ReactNode } from 'react'
import { Flex, Space, Typography, theme } from 'antd'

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

  return (
    <Flex
      justify="space-between"
      align="center"
      wrap="wrap"
      gap={12}
      className={className}
    >
      <Space size={12} align="center">
        {prefix}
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
        <div>
          <Title level={4} style={{ margin: 0, lineHeight: 1.3 }}>
            {title}
          </Title>
          {subtitle && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {subtitle}
            </Text>
          )}
        </div>
      </Space>

      {extra && <Space wrap>{extra}</Space>}
    </Flex>
  )
}
