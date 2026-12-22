import { Typography, theme } from 'antd'

const { Text } = Typography

interface BrandLogoProps {
  collapsed?: boolean
  size?: number
  title?: string
}

export function BrandLogo({
  collapsed = false,
  size = 30,
  title = 'Smart Tools',
}: BrandLogoProps) {
  const { token } = theme.useToken()

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'flex-start',
        gap: 10,
        minWidth: 0,
      }}
    >
      <img
        src="/brand/giggle-logo.png"
        alt="GiggleTech"
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          borderRadius: 8,
          objectFit: 'contain',
          background: '#FFFFFF',
          padding: 2,
          border: `1px solid ${token.colorBorderSecondary}`,
          flexShrink: 0,
        }}
      />
      {!collapsed && (
        <Text
          strong
          ellipsis
          style={{
            fontSize: 15,
            letterSpacing: '-0.01em',
            lineHeight: 1.2,
          }}
        >
          {title}
        </Text>
      )}
    </div>
  )
}
