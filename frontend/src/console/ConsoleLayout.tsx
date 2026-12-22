import { useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Avatar,
  Button,
  Drawer,
  Dropdown,
  Grid,
  Layout,
  Menu,
  Space,
  Typography,
  theme,
  type MenuProps,
} from 'antd'
import {
  FileTextOutlined,
  HomeOutlined,
  LogoutOutlined,
  MenuOutlined,
  MobileOutlined,
  SyncOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { clearConsoleSession, getStoredUser } from './consoleApi'

const { Sider, Header, Content } = Layout
const { Text } = Typography

interface ConsoleLayoutProps {
  children: ReactNode
}

const NAV_ITEMS: MenuProps['items'] = [
  {
    key: '/console/devices',
    icon: <MobileOutlined />,
    label: '设备与 IMEI',
  },
  {
    key: '/console/erp-sync',
    icon: <SyncOutlined />,
    label: 'ERP 同步',
  },
  {
    key: '/console/logs',
    icon: <FileTextOutlined />,
    label: '请求日志',
  },
]

function resolveSelectedKey(pathname: string): string {
  if (pathname.startsWith('/console/erp-sync')) return '/console/erp-sync'
  if (pathname.startsWith('/console/logs')) return '/console/logs'
  return '/console/devices'
}

export function ConsoleLayout({ children }: ConsoleLayoutProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const screens = Grid.useBreakpoint()
  const { token } = theme.useToken()
  const user = getStoredUser()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const isDesktop = Boolean(screens.lg)
  const selectedKey = resolveSelectedKey(location.pathname)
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

  const brandHeader = (showTitle: boolean) => (
    <div
      style={{
        height: 56,
        display: 'flex',
        alignItems: 'center',
        justifyContent: showTitle ? 'flex-start' : 'center',
        padding: showTitle ? '0 16px' : '0 8px',
        gap: 10,
        borderBottom: `1px solid ${token.colorBorderSecondary}`,
      }}
    >
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: token.borderRadius,
          background: token.colorPrimaryBg,
          color: token.colorPrimary,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <MobileOutlined style={{ fontSize: 16 }} />
      </div>
      {showTitle && (
        <Text strong ellipsis style={{ fontSize: 15 }}>
          Smart Tools
        </Text>
      )}
    </div>
  )

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {isDesktop ? (
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          width={220}
          theme="light"
          className="print:hidden"
          style={{
            background: token.colorBgContainer,
            borderInlineEnd: `1px solid ${token.colorBorderSecondary}`,
            position: 'sticky',
            top: 0,
            height: '100vh',
            overflow: 'auto',
          }}
        >
          {brandHeader(!collapsed)}
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            items={NAV_ITEMS}
            onClick={handleMenuClick}
            style={{ borderInlineEnd: 'none', paddingTop: 8 }}
          />
        </Sider>
      ) : (
        <Drawer
          placement="left"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          width={240}
          styles={{ body: { padding: 0 } }}
          closable={false}
        >
          {brandHeader(true)}
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            items={NAV_ITEMS}
            onClick={handleMenuClick}
            style={{ borderInlineEnd: 'none', paddingTop: 8 }}
          />
        </Drawer>
      )}

      <Layout>
        <Header
          className="print:hidden"
          style={{
            height: 56,
            lineHeight: '56px',
            padding: '0 20px',
            background: token.colorBgContainer,
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <Space>
            {!isDesktop && (
              <Button
                type="text"
                icon={<MenuOutlined />}
                aria-label="打开导航"
                onClick={() => setMobileOpen(true)}
              />
            )}
            {!isDesktop && <Text strong>Smart Tools</Text>}
          </Space>

          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
            <Button type="text" style={{ height: 40, paddingInline: 8 }}>
              <Space size={8}>
                <Avatar size="small" icon={<UserOutlined />} />
                <Text>{displayName}</Text>
              </Space>
            </Button>
          </Dropdown>
        </Header>

        <Content
          style={{
            padding: isDesktop ? 24 : 16,
            maxWidth: 1440,
            width: '100%',
            margin: '0 auto',
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}
