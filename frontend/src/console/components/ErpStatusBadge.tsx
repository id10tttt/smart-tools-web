import { theme } from 'antd'

const STATUS_STYLES = {
  synced: {
    label: '已同步',
    dotLight: '#248A3D',
    dotDark: '#30D158',
    bgLight: 'rgba(36, 138, 61, 0.10)',
    bgDark: 'rgba(48, 209, 88, 0.16)',
    textLight: '#1E7232',
    textDark: '#30D158',
  },
  failed: {
    label: '同步失败',
    dotLight: '#D70015',
    dotDark: '#FF453A',
    bgLight: 'rgba(215, 0, 21, 0.09)',
    bgDark: 'rgba(255, 69, 58, 0.16)',
    textLight: '#B80012',
    textDark: '#FF6961',
  },
  running: {
    label: '同步中',
    dotLight: '#0071E3',
    dotDark: '#0A84FF',
    bgLight: 'rgba(0, 113, 227, 0.10)',
    bgDark: 'rgba(10, 132, 255, 0.18)',
    textLight: '#0062C4',
    textDark: '#409CFF',
  },
  pending: {
    label: '待同步',
    dotLight: '#B25000',
    dotDark: '#FF9F0A',
    bgLight: 'rgba(178, 80, 0, 0.10)',
    bgDark: 'rgba(255, 159, 10, 0.16)',
    textLight: '#9A4400',
    textDark: '#FFB340',
  },
  none: {
    label: '未上报',
    dotLight: '#86868B',
    dotDark: '#8E8E93',
    bgLight: 'rgba(0, 0, 0, 0.045)',
    bgDark: 'rgba(255, 255, 255, 0.08)',
    textLight: '#6E6E73',
    textDark: '#A1A1A6',
  },
} as const

export function ErpStatusBadge({ status }: { status?: string | null }) {
  const { token } = theme.useToken()
  const isDark = token.colorBgLayout === '#000000'

  const key =
    !status
      ? 'none'
      : status === 'synced'
        ? 'synced'
        : status === 'failed'
          ? 'failed'
          : status === 'running'
            ? 'running'
            : 'pending'

  const cfg = STATUS_STYLES[key]

  return (
    <span
      className="apple-status-pill"
      style={{
        background: isDark ? cfg.bgDark : cfg.bgLight,
        color: isDark ? cfg.textDark : cfg.textLight,
      }}
    >
      <span
        className="apple-status-dot"
        aria-hidden="true"
        style={{ backgroundColor: isDark ? cfg.dotDark : cfg.dotLight }}
      />
      <span>{cfg.label}</span>
    </span>
  )
}
