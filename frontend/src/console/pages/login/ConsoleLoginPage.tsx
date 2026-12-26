import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alert, Button, Flex, Form, Input, Segmented, Tooltip, Typography, theme } from 'antd'
import {
  ArrowLeftOutlined,
  DesktopOutlined,
  LockOutlined,
  MoonOutlined,
  SunOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { fetchAuthConfig, loginWithErp, type ConsoleAuthConfig } from '../../api/auth'
import { ConsoleApiError } from '../../api/client'
import { BrandLogo } from '../../components/BrandLogo'
import { TurnstileWidget } from '../../components/TurnstileWidget'
import type { ConsoleThemePreference } from '../../hooks/useSystemTheme'

const { Title, Text } = Typography

interface LoginFormValues {
  username: string
  password: string
}

interface ConsoleLoginPageProps {
  resolvedTheme: 'light' | 'dark'
  themePreference: ConsoleThemePreference
  onThemePreferenceChange: (next: ConsoleThemePreference) => void
}

interface LoginRouteState {
  expired?: boolean
  from?: string
}

export function ConsoleLoginPage({
  resolvedTheme,
  themePreference,
  onThemePreferenceChange,
}: ConsoleLoginPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const routeState = (location.state as LoginRouteState | null) ?? null
  const { token } = theme.useToken()
  const [submitting, setSubmitting] = useState(false)
  const [expiredNotice, setExpiredNotice] = useState(Boolean(routeState?.expired))
  const [error, setError] = useState<string | null>(null)
  const [authConfig, setAuthConfig] = useState<ConsoleAuthConfig | null>(null)
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)

  useEffect(() => {
    if (routeState?.expired) {
      setExpiredNotice(true)
    }
  }, [routeState?.expired])

  useEffect(() => {
    let active = true
    fetchAuthConfig().then((cfg) => {
      if (active) setAuthConfig(cfg)
    })
    return () => {
      active = false
    }
  }, [])

  const turnstileRequired = Boolean(authConfig?.turnstile_enabled && authConfig?.turnstile_site_key)

  const handleTurnstileToken = useCallback((tok: string) => {
    setTurnstileToken(tok)
    setError((prev) => (prev?.includes('人机安全验证') ? null : prev))
  }, [])

  const handleTurnstileExpire = useCallback(() => {
    setTurnstileToken(null)
  }, [])

  const handleTurnstileError = useCallback(() => {
    setTurnstileToken(null)
    setError('人机安全验证加载或校验异常，请重试')
  }, [])

  const handleFinish = async (values: LoginFormValues) => {
    if (turnstileRequired && !turnstileToken) {
      setError('请先完成人机安全验证')
      return
    }
    setSubmitting(true)
    setError(null)
    setExpiredNotice(false)
    try {
      await loginWithErp(values.username, values.password, turnstileToken)
      const redirectTarget =
        routeState?.from &&
        routeState.from.startsWith('/console/') &&
        !routeState.from.startsWith('/console/login')
          ? routeState.from
          : '/console/devices'
      navigate(redirectTarget, { replace: true })
    } catch (err) {
      setError(err instanceof ConsoleApiError ? err.message : '登录失败，请检查网络或账号')
      if (turnstileRequired) {
        setTurnstileToken(null)
        setTurnstileResetKey((prev) => prev + 1)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Flex
      vertical
      align="center"
      justify="center"
      style={{
        minHeight: '100dvh',
        padding: '32px 16px',
        background: token.colorBgLayout,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top-right Apple-style theme switcher */}
      <div
        style={{
          position: 'fixed',
          top: 18,
          right: 20,
          zIndex: 10,
        }}
      >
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
      </div>

      {/* Subtle Apple-style top ambient light */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: -180,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 680,
          height: 380,
          borderRadius: '50%',
          background:
            resolvedTheme === 'dark'
              ? 'radial-gradient(closest-side, rgba(10, 132, 255, 0.14), rgba(10, 132, 255, 0) 75%)'
              : 'radial-gradient(closest-side, rgba(0, 113, 227, 0.10), rgba(0, 113, 227, 0) 75%)',
          pointerEvents: 'none',
        }}
      />

      <div
        className="console-login-card"
        style={{
          width: '100%',
          maxWidth: 410,
          padding: '40px 36px 34px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Flex vertical align="center" gap={12} style={{ marginBottom: 28, textAlign: 'center' }}>
          <BrandLogo collapsed size={52} />
          <div>
            <Title
              level={3}
              style={{
                margin: 0,
                fontSize: 23,
                fontWeight: 600,
                letterSpacing: '-0.025em',
                color: token.colorText,
              }}
            >
              Smart Tools
            </Title>
            <Text
              type="secondary"
              style={{
                display: 'block',
                marginTop: 4,
                fontSize: 13,
                letterSpacing: '-0.005em',
              }}
            >
              内部设备档案、质检与 Apple VPP 控制台
            </Text>
          </div>
        </Flex>

        {expiredNotice && !error && (
          <Alert
            type="warning"
            showIcon
            title="登录已过期，请重新登录"
            style={{ marginBottom: 20, borderRadius: 12 }}
          />
        )}

        {error && (
          <Alert
            type="error"
            showIcon
            title={error}
            style={{ marginBottom: 20, borderRadius: 12 }}
          />
        )}

        <Form<LoginFormValues>
          layout="vertical"
          requiredMark={false}
          onFinish={(values) => void handleFinish(values)}
          autoComplete="on"
        >
          <Form.Item
            name="username"
            label={<span style={{ fontSize: 13, fontWeight: 500 }}>ERP 账号</span>}
            rules={[{ required: true, message: '请输入用户名' }]}
            style={{ marginBottom: 16 }}
          >
            <Input
              size="large"
              prefix={<UserOutlined style={{ color: token.colorTextTertiary }} />}
              placeholder="输入用户名"
              autoComplete="username"
              style={{ height: 44, borderRadius: 12 }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span style={{ fontSize: 13, fontWeight: 500 }}>密码</span>}
            rules={[{ required: true, message: '请输入密码' }]}
            style={{ marginBottom: turnstileRequired ? 18 : 24 }}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined style={{ color: token.colorTextTertiary }} />}
              placeholder="输入密码"
              autoComplete="current-password"
              style={{ height: 44, borderRadius: 12 }}
            />
          </Form.Item>

          {turnstileRequired && authConfig?.turnstile_site_key && (
            <div style={{ marginBottom: 20 }}>
              <TurnstileWidget
                siteKey={authConfig.turnstile_site_key}
                theme={resolvedTheme}
                resetKey={turnstileResetKey}
                onToken={handleTurnstileToken}
                onExpire={handleTurnstileExpire}
                onError={handleTurnstileError}
              />
            </div>
          )}

          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={submitting}
              disabled={turnstileRequired && !turnstileToken}
              style={{
                height: 44,
                borderRadius: 999,
                fontSize: 15,
                fontWeight: 500,
                letterSpacing: '-0.01em',
              }}
            >
              登录控制台
            </Button>
          </Form.Item>
        </Form>
      </div>

      <Link
        to="/"
        style={{
          marginTop: 24,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 13,
          color: token.colorTextSecondary,
          textDecoration: 'none',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <ArrowLeftOutlined style={{ fontSize: 11 }} />
        <span>返回 GiggleTech 官网</span>
      </Link>
    </Flex>
  )
}
