import { Typography, theme } from 'antd'

const { Text } = Typography

interface BrandLogoProps {
  collapsed?: boolean
  size?: number
  title?: string
  subtitle?: string
}

export function BrandLogo({
  collapsed = false,
  size = 28,
  title = 'Smart Tools',
  subtitle,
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
          borderRadius: Math.round(size * 0.28),
          objectFit: 'contain',
          background: '#FFFFFF',
          padding: Math.max(2, Math.round(size * 0.08)),
          border: `1px solid ${token.colorBorderSecondary}`,
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.06)',
          flexShrink: 0,
        }}
      />
      {!collapsed && (
        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Text
            strong
            ellipsis
            style={{
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: '-0.02em',
              lineHeight: 1.2,
              color: token.colorText,
            }}
          >
            {title}
          </Text>
          {subtitle && (
            <Text
              type="secondary"
              ellipsis
              style={{
                fontSize: 11,
                lineHeight: 1.2,
                letterSpacing: '0.01em',
                marginTop: 1,
              }}
            >
              {subtitle}
            </Text>
          )}
        </div>
      )}
    </div>
  )
}
