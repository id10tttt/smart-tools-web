import { useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Avatar,
  Breadcrumb,
  Button,
  Drawer,
  Dropdown,
  Grid,
  Layout,
  Menu,
  Segmented,
  Space,
  Tooltip,
  Typography,
  theme,
  type MenuProps,
} from 'antd'
import {
  ApiOutlined,
  AppleOutlined,
  AppstoreOutlined,
  CloudSyncOutlined,
  CodeOutlined,
  DashboardOutlined,
  DatabaseOutlined,
  DesktopOutlined,
  HomeOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  MobileOutlined,
  MoonOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  SunOutlined,
  UnorderedListOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { clearConsoleSession, getStoredUser } from '../api/session'
import type { ConsoleThemePreference } from '../hooks/useSystemTheme'
import { BrandLogo } from './BrandLogo'

const { Sider, Header, Content } = Layout
const { Text } = Typography

interface ConsoleLayoutProps {
  children: ReactNode
  themePreference: ConsoleThemePreference
  onThemePreferenceChange: (next: ConsoleThemePreference) => void
}

const NAV_ITEMS: MenuProps['items'] = [
  {
    key: '/console/dashboard',
    icon: <DashboardOutlined />,
    label: 'Dashboard',
  },
  {
    key: '/console/devices',
    icon: <MobileOutlined />,
    label: '设备与 IMEI',
  },
  {
    key: '/console/vpp',
    icon: <AppleOutlined />,
    label: 'Apple VPP',
    children: [
      {
        key: '/console/vpp/tasks',
        icon: <UnorderedListOutlined />,
        label: '异步任务',
      },
      {
        key: '/console/vpp/licenses',
        icon: <SafetyCertificateOutlined />,
        label: '设备许可',
      },
      {
        key: '/console/vpp/apps',
        icon: <AppstoreOutlined />,
        label: '应用资产',
      },
    ],
  },
  {
    type: 'divider',
  },
  {
    key: '/console/erp-sync',
    icon: <CloudSyncOutlined />,
    label: 'ERP 同步',
  },
  {
    key: '/console/catalog',
    icon: <DatabaseOutlined />,
    label: '机型映射',
  },
  {
    key: '/console/logs',
    icon: <ApiOutlined />,
    label: '请求日志',
  },
  {
    key: '/console/worker-logs',
    icon: <CodeOutlined />,
    label: 'Worker 日志',
  },
  {
    type: 'divider',
  },
  {
    key: '/console/settings',
    icon: <SettingOutlined />,
    label: '系统设置',
  },
]

function resolveRouteMeta(pathname: string): {
  key: string
  crumbs: Array<{ title: string; path?: string }>
  isListWorkspace: boolean
} {
  if (pathname.startsWith('/console/dashboard')) {
    return { key: '/console/dashboard', crumbs: [{ title: 'Dashboard' }], isListWorkspace: false }
  }
  if (pathname.startsWith('/console/settings')) {
    return { key: '/console/settings', crumbs: [{ title: '系统设置' }], isListWorkspace: false }
  }
  if (pathname.startsWith('/console/vpp/licenses')) {
    return {
      key: '/console/vpp/licenses',
      crumbs: [{ title: 'Apple VPP', path: '/console/vpp/tasks' }, { title: '设备许可' }],
      isListWorkspace: true,
    }
  }
  if (pathname.startsWith('/console/vpp/apps')) {
    return {
      key: '/console/vpp/apps',
      crumbs: [{ title: 'Apple VPP', path: '/console/vpp/tasks' }, { title: '应用资产' }],
      isListWorkspace: true,
    }
  }
  if (pathname.startsWith('/console/vpp')) {
    return {
      key: '/console/vpp/tasks',
      crumbs: [{ title: 'Apple VPP', path: '/console/vpp/tasks' }, { title: '异步任务' }],
      isListWorkspace: true,
    }
  }
  if (pathname.startsWith('/console/erp-sync')) {
    return { key: '/console/erp-sync', crumbs: [{ title: 'ERP 同步' }], isListWorkspace: true }
  }
  if (pathname.startsWith('/console/catalog')) {
    return { key: '/console/catalog', crumbs: [{ title: '机型映射' }], isListWorkspace: true }
  }
  if (pathname.startsWith('/console/logs')) {
    return { key: '/console/logs', crumbs: [{ title: '请求日志' }], isListWorkspace: true }
  }
  if (pathname.startsWith('/console/worker-logs')) {
    return { key: '/console/worker-logs', crumbs: [{ title: 'Worker 日志' }], isListWorkspace: true }
  }
  if (pathname.startsWith('/console/devices/')) {
    return {
      key: '/console/devices',
      crumbs: [
        { title: '设备与 IMEI', path: '/console/devices' },
        { title: '设备详情' },
      ],
      isListWorkspace: false,
    }
  }
  return { key: '/console/devices', crumbs: [{ title: '设备与 IMEI' }], isListWorkspace: true }
}

const THEME_CYCLE: ConsoleThemePreference[] = ['light', 'dark', 'auto']
const THEME_META: Record<ConsoleThemePreference, { label: string; icon: ReactNode }> = {
  light: { label: '亮色模式（点击切换）', icon: <SunOutlined /> },
  dark: { label: '暗色模式（点击切换）', icon: <MoonOutlined /> },
  auto: { label: '跟随系统（点击切换）', icon: <DesktopOutlined /> },
}

export function ConsoleLayout({
  children,
  themePreference,
  onThemePreferenceChange,
}: ConsoleLayoutProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const screens = Grid.useBreakpoint()
  const { token } = theme.useToken()
  const user = getStoredUser()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const isDesktop = Boolean(screens.lg)
  const isCompactMobile = !screens.sm
  const { key: selectedKey, crumbs, isListWorkspace } = resolveRouteMeta(location.pathname)
  const lockViewport = isDesktop && isListWorkspace
  const displayName = user?.name || user?.username || '管理员'
  const mobileTitle = crumbs[crumbs.length - 1]?.title || 'Smart Tools'

  const handleLogout = () => {
    clearConsoleSession()
    navigate('/console/login', { replace: true })
  }

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    navigate(key)
    setMobileOpen(false)
  }

  const cycleTheme = () => {
    const idx = THEME_CYCLE.indexOf(themePreference)
    const next = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length]
    onThemePreferenceChange(next)
  }

  const userMenuItems: MenuProps['items'] = [
    ...(isCompactMobile
      ? [
          {
            key: 'whoami',
            disabled: true,
            label: (
              <Text strong style={{ fontSize: 13 }}>
                {displayName}
              </Text>
            ),
          },
          { type: 'divider' as const },
        ]
      : []),
    {
      key: 'home',
      icon: <HomeOutlined />,
      label: '返回官网',
      onClick: () => navigate('/'),
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
      onClick: handleLogout,
    },
  ]

  const siderBrand = (isCollapsed: boolean) => (
    <div
      style={{
        height: 54,
        display: 'flex',
        alignItems: 'center',
        justifyContent: isCollapsed ? 'center' : 'flex-start',
        padding: isCollapsed ? '0 10px' : '0 16px',
        borderBottom: `1px solid ${token.colorBorderSecondary}`,
      }}
    >
      <BrandLogo collapsed={isCollapsed} size={26} />
    </div>
  )

  return (
    <Layout
      className="print:hidden"
      style={{
        minHeight: '100dvh',
        height: lockViewport ? '100dvh' : undefined,
        overflowX: 'clip',
      }}
    >
      {isDesktop ? (
        <Sider
          collapsible
          collapsed={collapsed}
          trigger={null}
          width={204}
          collapsedWidth={64}
          theme="light"
          className="console-frosted-sider print:hidden"
          style={{
            borderInlineEnd: `1px solid ${token.colorBorderSecondary}`,
            position: 'sticky',
            top: 0,
            height: '100dvh',
            overflow: 'auto',
          }}
        >
          {siderBrand(collapsed)}
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            defaultOpenKeys={['/console/vpp']}
            items={NAV_ITEMS}
            onClick={handleMenuClick}
            style={{ borderInlineEnd: 'none', paddingTop: 10 }}
          />
        </Sider>
      ) : (
        <Drawer
          placement="left"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          size={248}
          styles={{
            body: {
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              paddingBottom: 'env(safe-area-inset-bottom)',
            },
          }}
          closable={false}
        >
          {siderBrand(false)}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <Menu
              mode="inline"
              selectedKeys={[selectedKey]}
              items={NAV_ITEMS}
              onClick={handleMenuClick}
              style={{ borderInlineEnd: 'none', paddingTop: 10 }}
            />
          </div>
          <div
            style={{
              padding: '12px 16px',
              borderTop: `1px solid ${token.colorBorderSecondary}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <Space size={8} style={{ minWidth: 0 }}>
              <Avatar
                size={26}
                icon={<UserOutlined />}
                style={{ backgroundColor: token.colorPrimary, flexShrink: 0 }}
              />
              <Text ellipsis style={{ fontSize: 13, fontWeight: 500 }}>
                {displayName}
              </Text>
            </Space>
            <Button
              type="text"
              size="small"
              danger
              icon={<LogoutOutlined />}
              aria-label="退出登录"
              onClick={handleLogout}
            />
          </div>
        </Drawer>
      )}

      <Layout
        style={{
          minWidth: 0,
          height: lockViewport ? '100dvh' : undefined,
          overflow: lockViewport ? 'hidden' : undefined,
        }}
      >
        <Header
          className="console-frosted-header print:hidden"
          style={{
            height: 54,
            lineHeight: '54px',
            padding: isDesktop ? '0 20px 0 14px' : '0 10px',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            position: 'sticky',
            top: 0,
            zIndex: 20,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: isDesktop ? 12 : 6, minWidth: 0, flex: 1 }}>
            {isDesktop ? (
              <Tooltip title={collapsed ? '展开侧边栏' : '收起侧边栏'}>
                <Button
                  type="text"
                  icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                  aria-label={collapsed ? '展开侧边栏' : '收起侧边栏'}
                  onClick={() => setCollapsed((prev) => !prev)}
                />
              </Tooltip>
            ) : (
              <Button
                type="text"
                icon={<MenuOutlined />}
                aria-label="打开导航"
                onClick={() => setMobileOpen(true)}
                style={{ width: 40, height: 40, flexShrink: 0 }}
              />
            )}

            {isDesktop ? (
              <Breadcrumb
                items={crumbs.map((c) => ({
                  title: c.path ? (
                    <a
                      onClick={(e) => {
                        e.preventDefault()
                        navigate(c.path!)
                      }}
                    >
                      {c.title}
                    </a>
                  ) : (
                    c.title
                  ),
                }))}
              />
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <BrandLogo collapsed size={24} />
                <Text
                  strong
                  ellipsis
                  style={{
                    fontSize: 15,
                    letterSpacing: '-0.015em',
                    lineHeight: 1.2,
                  }}
                >
                  {mobileTitle}
                </Text>
              </div>
            )}
          </div>

          <Space size={isCompactMobile ? 4 : 10} align="center" style={{ flexShrink: 0 }}>
            {isCompactMobile ? (
              <Tooltip title={THEME_META[themePreference].label}>
                <Button
                  type="text"
                  icon={THEME_META[themePreference].icon}
                  aria-label={THEME_META[themePreference].label}
                  onClick={cycleTheme}
                  style={{ width: 38, height: 38 }}
                />
              </Tooltip>
            ) : (
              <Segmented
                size="small"
                aria-label="切换主题模式"
                value={themePreference}
                onChange={(val) => onThemePreferenceChange(val as ConsoleThemePreference)}
                options={[
                  {
                    value: 'light',
                    icon: (
                      <Tooltip title="亮色模式">
                        <SunOutlined />
                      </Tooltip>
                    ),
                  },
                  {
                    value: 'dark',
                    icon: (
                      <Tooltip title="暗色模式">
                        <MoonOutlined />
                      </Tooltip>
                    ),
                  },
                  {
                    value: 'auto',
                    icon: (
                      <Tooltip title="跟随系统 (Auto)">
                        <DesktopOutlined />
                      </Tooltip>
                    ),
                  },
                ]}
              />
            )}

            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
              <Button
                type="text"
                aria-label={`账号菜单：${displayName}`}
                style={{
                  height: isCompactMobile ? 38 : 34,
                  width: isCompactMobile ? 38 : undefined,
                  paddingInline: isCompactMobile ? 0 : 10,
                  borderRadius: 999,
                }}
              >
                <Space size={8}>
                  <Avatar
                    size={isCompactMobile ? 26 : 22}
                    icon={<UserOutlined />}
                    style={{ backgroundColor: token.colorPrimary }}
                  />
                  {!isCompactMobile && (
                    <Text style={{ fontSize: 13, fontWeight: 500 }}>{displayName}</Text>
                  )}
                </Space>
              </Button>
            </Dropdown>
          </Space>
        </Header>

        <Content
          style={
            lockViewport
              ? {
                  padding: '14px 20px',
                  width: '100%',
                  flex: 1,
                  minHeight: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                }
              : {
                  padding: isDesktop ? '22px 24px' : '12px 12px calc(18px + env(safe-area-inset-bottom))',
                  maxWidth: 1600,
                  width: '100%',
                  margin: '0 auto',
                }
          }
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}
