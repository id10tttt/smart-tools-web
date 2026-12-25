import { theme as antdTheme, type ThemeConfig } from 'antd'

export function createConsoleTheme(mode: 'dark' | 'light'): ThemeConfig {
  const isDark = mode === 'dark'

  return {
    algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      // Apple System Accent & Semantic Colors
      colorPrimary: isDark ? '#0A84FF' : '#0071E3',
      colorInfo: isDark ? '#0A84FF' : '#0071E3',
      colorSuccess: isDark ? '#30D158' : '#34C759',
      colorSuccessBg: isDark ? 'rgba(48, 209, 88, 0.14)' : 'rgba(52, 199, 89, 0.11)',
      colorSuccessBorder: isDark ? 'rgba(48, 209, 88, 0.30)' : 'rgba(52, 199, 89, 0.24)',
      colorSuccessText: isDark ? '#30D158' : '#1D7A36',
      colorWarning: isDark ? '#FF9F0A' : '#FF9500',
      colorWarningBg: isDark ? 'rgba(255, 159, 10, 0.15)' : 'rgba(255, 149, 0, 0.11)',
      colorError: isDark ? '#FF453A' : '#FF3B30',
      colorErrorBg: isDark ? 'rgba(255, 69, 58, 0.15)' : 'rgba(255, 59, 48, 0.10)',

      // Apple Neutral Surface & Typography Hierarchy
      colorBgLayout: isDark ? '#000000' : '#F5F5F7',
      colorBgContainer: isDark ? '#161617' : '#FFFFFF',
      colorBgElevated: isDark ? '#1D1D1F' : '#FFFFFF',
      colorText: isDark ? '#F5F5F7' : '#1D1D1F',
      colorTextSecondary: isDark ? '#A1A1A6' : '#6E6E73',
      colorTextTertiary: isDark ? '#6E6E73' : '#86868B',
      colorBorder: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(0, 0, 0, 0.10)',
      colorBorderSecondary: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
      colorFillSecondary: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
      colorFillTertiary: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.025)',

      // Refined Apple Geometry & Typography
      borderRadius: 10,
      borderRadiusSM: 8,
      borderRadiusLG: 16,
      borderRadiusXS: 6,
      fontFamily:
        "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'PingFang SC', 'Hiragino Sans GB', 'Helvetica Neue', 'Microsoft YaHei', sans-serif",
      fontFamilyCode:
        "'SF Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
      boxShadowSecondary: isDark
        ? '0 12px 36px -8px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.08)'
        : '0 10px 30px -10px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.03)',
    },
    components: {
      Layout: {
        siderBg: isDark ? 'rgba(22, 22, 23, 0.86)' : 'rgba(245, 245, 247, 0.86)',
        headerBg: isDark ? 'rgba(22, 22, 23, 0.78)' : 'rgba(255, 255, 255, 0.78)',
        bodyBg: isDark ? '#000000' : '#F5F5F7',
        headerHeight: 54,
        headerPadding: '0 20px',
      },
      Menu: {
        itemBg: 'transparent',
        subMenuItemBg: 'transparent',
        itemBorderRadius: 10,
        itemMarginInline: 10,
        itemMarginBlock: 3,
        itemPaddingInline: 12,
        iconMarginInlineEnd: 10,
        itemHeight: 38,
        activeBarBorderWidth: 0,
        itemSelectedBg: isDark ? 'rgba(10, 132, 255, 0.18)' : 'rgba(0, 113, 227, 0.10)',
        itemSelectedColor: isDark ? '#409CFF' : '#0071E3',
        itemHoverBg: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
      },
      Button: {
        primaryShadow: 'none',
        defaultShadow: 'none',
        dangerShadow: 'none',
        fontWeight: 500,
      },
      Card: {
        headerFontSize: 15,
        headerFontSizeSM: 14,
        borderRadiusLG: 16,
      },
      Table: {
        headerBg: isDark ? '#1C1C1E' : '#FBFBFD',
        headerColor: isDark ? '#A1A1A6' : '#6E6E73',
        headerSplitColor: 'transparent',
        rowHoverBg: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.022)',
        borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.055)',
      },
      Segmented: {
        trackBg: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
        itemSelectedBg: isDark ? '#2C2C2E' : '#FFFFFF',
        trackPadding: 2,
      },
      Input: {
        activeShadow: isDark
          ? '0 0 0 3px rgba(10, 132, 255, 0.25)'
          : '0 0 0 3px rgba(0, 113, 227, 0.16)',
      },
      Select: {
        optionSelectedBg: isDark ? 'rgba(10, 132, 255, 0.18)' : 'rgba(0, 113, 227, 0.08)',
      },
      Modal: {
        borderRadiusLG: 20,
      },
      Drawer: {
        colorBgElevated: isDark ? '#161617' : '#FFFFFF',
      },
      Tag: {
        borderRadiusSM: 999,
      },
    },
  }
}
