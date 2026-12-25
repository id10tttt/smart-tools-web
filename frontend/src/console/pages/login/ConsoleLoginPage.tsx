import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Flex, Form, Input, Typography, theme } from 'antd'
import { ArrowLeftOutlined, LockOutlined, UserOutlined } from '@ant-design/icons'
import { loginWithErp } from '../../api/auth'
import { ConsoleApiError } from '../../api/client'
import { BrandLogo } from '../../components/BrandLogo'

const { Title, Text } = Typography

interface LoginFormValues {
  username: string
  password: string
}

export function ConsoleLoginPage() {
  const navigate = useNavigate()
  const { token } = theme.useToken()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFinish = async (values: LoginFormValues) => {
    setSubmitting(true)
    setError(null)
    try {
      await loginWithErp(values.username, values.password)
      navigate('/console/devices', { replace: true })
    } catch (err) {
      setError(err instanceof ConsoleApiError ? err.message : '登录失败，请检查网络或账号')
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
            'radial-gradient(closest-side, rgba(0, 113, 227, 0.10), rgba(0, 113, 227, 0) 75%)',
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
            style={{ marginBottom: 24 }}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined style={{ color: token.colorTextTertiary }} />}
              placeholder="输入密码"
              autoComplete="current-password"
              style={{ height: 44, borderRadius: 12 }}
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={submitting}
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
