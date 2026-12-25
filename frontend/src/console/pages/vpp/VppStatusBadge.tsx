import { theme } from 'antd'
import type { VppLicenseItem, VppTaskItem } from '../../api/vpp'

interface PillStyle {
  label: string
  dotLight: string
  dotDark: string
  bgLight: string
  bgDark: string
  textLight: string
  textDark: string
}

const TONES = {
  green: {
    dotLight: '#34C759',
    dotDark: '#30D158',
    bgLight: 'rgba(52, 199, 89, 0.12)',
    bgDark: 'rgba(48, 209, 88, 0.16)',
    textLight: '#1D7A36',
    textDark: '#30D158',
  },
  blue: {
    dotLight: '#0071E3',
    dotDark: '#0A84FF',
    bgLight: 'rgba(0, 113, 227, 0.10)',
    bgDark: 'rgba(10, 132, 255, 0.18)',
    textLight: '#0062C4',
    textDark: '#409CFF',
  },
  teal: {
    dotLight: '#32ADE6',
    dotDark: '#64D2FF',
    bgLight: 'rgba(50, 173, 230, 0.12)',
    bgDark: 'rgba(100, 210, 255, 0.16)',
    textLight: '#0E6B94',
    textDark: '#64D2FF',
  },
  amber: {
    dotLight: '#FF9500',
    dotDark: '#FF9F0A',
    bgLight: 'rgba(255, 149, 0, 0.12)',
    bgDark: 'rgba(255, 159, 10, 0.16)',
    textLight: '#A85600',
    textDark: '#FFB340',
  },
  red: {
    dotLight: '#FF3B30',
    dotDark: '#FF453A',
    bgLight: 'rgba(255, 59, 48, 0.10)',
    bgDark: 'rgba(255, 69, 58, 0.16)',
    textLight: '#C41C13',
    textDark: '#FF6961',
  },
  purple: {
    dotLight: '#AF52DE',
    dotDark: '#BF5AF2',
    bgLight: 'rgba(175, 82, 222, 0.10)',
    bgDark: 'rgba(191, 90, 242, 0.16)',
    textLight: '#7E2EA8',
    textDark: '#DA8FFF',
  },
  neutral: {
    dotLight: '#8E8E93',
    dotDark: '#8E8E93',
    bgLight: 'rgba(0, 0, 0, 0.05)',
    bgDark: 'rgba(255, 255, 255, 0.08)',
    textLight: '#6E6E73',
    textDark: '#A1A1A6',
  },
} as const

function ApplePill({ style, showDot = true }: { style: PillStyle; showDot?: boolean }) {
  const { token } = theme.useToken()
  const isDark = token.colorBgLayout === '#000000'
  return (
    <span
      className="apple-status-pill"
      style={{
        background: isDark ? style.bgDark : style.bgLight,
        color: isDark ? style.textDark : style.textLight,
      }}
    >
      {showDot && (
        <span
          className="apple-status-dot"
          aria-hidden="true"
          style={{ backgroundColor: isDark ? style.dotDark : style.dotLight }}
        />
      )}
      <span>{style.label}</span>
    </span>
  )
}

export function VppTaskStatusBadge({ status }: { status: VppTaskItem['status'] }) {
  const map: Record<string, PillStyle> = {
    queued: { label: '排队中', ...TONES.neutral },
    submitted: { label: '等待 Apple', ...TONES.blue },
    verifying: { label: '核实许可', ...TONES.teal },
    ready: { label: '许可就绪', ...TONES.blue },
    installed: { label: '已安装', ...TONES.green },
    install_failed: { label: '安装失败', ...TONES.amber },
    revoked: { label: '已回收', ...TONES.purple },
    failed: { label: '处理失败', ...TONES.red },
  }
  return <ApplePill style={map[status] ?? { label: status, ...TONES.neutral }} />
}

export function VppLicenseStateBadge({ state }: { state: VppLicenseItem['state'] }) {
  if (state === 'assigned') {
    return <ApplePill style={{ label: '已分配', ...TONES.green }} />
  }
  if (state === 'revoked') {
    return <ApplePill style={{ label: '已回收', ...TONES.neutral }} />
  }
  return <ApplePill style={{ label: '待核实', ...TONES.amber }} />
}

export function VppOperationBadge({ operation }: { operation: VppTaskItem['operation'] }) {
  if (operation === 'assign') {
    return <ApplePill style={{ label: '分配', ...TONES.blue }} showDot={false} />
  }
  return <ApplePill style={{ label: '回收', ...TONES.amber }} showDot={false} />
}
