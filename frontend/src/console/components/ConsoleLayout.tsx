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
  CloudSyncOutlined,
  CodeOutlined,
  DesktopOutlined,
  HomeOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  MobileOutlined,
  MoonOutlined,
  SunOutlined,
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
    key: '/console/devices',
    icon: <MobileOutlined />,
    label: '设备与 IMEI',
  },
  {
    key: '/console/vpp',
    icon: <AppleOutlined />,
    label: 'Apple VPP',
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
    key: '/console/logs',
    icon: <ApiOutlined />,
    label: '请求日志',
  },
  {
    key: '/console/worker-logs',
    icon: <CodeOutlined />,
    label: 'Worker 日志',
  },
]

function resolveRouteMeta(pathname: string): {
  key: string
  crumbs: Array<{ title: string; path?: string }>
  isListWorkspace: boolean
} {
  if (pathname.startsWith('/console/vpp')) {
    return { key: '/console/vpp', crumbs: [{ title: 'Apple VPP 分发' }], isListWorkspace: true }
  }
  if (pathname.startsWith('/console/erp-sync')) {
    return { key: '/console/erp-sync', crumbs: [{ title: 'ERP 同步' }], isListWorkspace: true }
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
  const { key: selectedKey, crumbs, isListWorkspace } = resolveRouteMeta(location.pathname)
  const displayName = user?.name || user?.username || '管理员'

  const handleLogout = () => {
    clearConsoleSession()
    navigate('/console/login', { replace: true })
  }

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    navigate(key)
    setMobileOpen(false)
  }

  const userMenuItems: MenuProps['items'] = [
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
      style={{ minHeight: '100dvh', height: isListWorkspace ? '100dvh' : undefined }}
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
          size={220}
          styles={{ body: { padding: 0 } }}
          closable={false}
        >
          {siderBrand(false)}
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            items={NAV_ITEMS}
            onClick={handleMenuClick}
            style={{ borderInlineEnd: 'none', paddingTop: 10 }}
          />
        </Drawer>
      )}

      <Layout style={{ minWidth: 0, height: isListWorkspace ? '100dvh' : undefined, overflow: isListWorkspace ? 'hidden' : undefined }}>
        <Header
          className="console-frosted-header print:hidden"
          style={{
            height: 54,
            lineHeight: '54px',
            padding: isDesktop ? '0 20px 0 14px' : '0 14px',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 10,
            flexShrink: 0,
          }}
        >
          <Space size={12} align="center">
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
              <BrandLogo size={24} />
            )}
          </Space>

          <Space size={10} align="center">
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

            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
              <Button
                type="text"
                style={{
                  height: 34,
                  paddingInline: 10,
                  borderRadius: 999,
                }}
              >
                <Space size={8}>
                  <Avatar
                    size={22}
                    icon={<UserOutlined />}
                    style={{ backgroundColor: token.colorPrimary }}
                  />
                  <Text style={{ fontSize: 13, fontWeight: 500 }}>{displayName}</Text>
                </Space>
              </Button>
            </Dropdown>
          </Space>
        </Header>

        <Content
          style={
            isListWorkspace
              ? {
                  padding: isDesktop ? '14px 20px' : '12px 12px',
                  width: '100%',
                  flex: 1,
                  minHeight: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                }
              : {
                  padding: isDesktop ? '22px 24px' : 14,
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
