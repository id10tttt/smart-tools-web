import { theme as antdTheme, type ThemeConfig } from 'antd'

export function createConsoleTheme(mode: 'dark' | 'light'): ThemeConfig {
  const isDark = mode === 'dark'

  return {
    algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: '#0071E3',
      borderRadius: 8,
      borderRadiusLG: 12,
      fontFamily:
        "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'Hiragino Sans GB', 'Helvetica Neue', 'Microsoft YaHei', sans-serif",
      fontFamilyCode:
        "'SF Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
      colorBgLayout: isDark ? '#0B0F17' : '#F4F6F9',
      colorBgContainer: isDark ? '#141923' : '#FFFFFF',
      colorBgElevated: isDark ? '#1A2130' : '#FFFFFF',
      colorBorderSecondary: isDark ? 'rgba(255, 255, 255, 0.08)' : '#EAECF0',
    },
    components: {
      Layout: {
        siderBg: isDark ? '#111622' : '#FFFFFF',
        headerBg: isDark ? '#111622' : '#FFFFFF',
        bodyBg: isDark ? '#0B0F17' : '#F4F6F9',
        headerHeight: 56,
        headerPadding: '0 24px',
      },
      Menu: {
        itemBorderRadius: 8,
        itemMarginInline: 4,
        itemPaddingInline: 10,
        iconMarginInlineEnd: 8,
        itemHeight: 38,
        activeBarBorderWidth: 0,
      },
      Card: {
        headerFontSize: 15,
        headerFontSizeSM: 14,
      },
      Table: {
        headerBg: isDark ? '#181F2E' : '#F8FAFC',
        rowHoverBg: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
      },
    },
  }
}
