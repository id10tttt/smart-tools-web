import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, Card, Form, Input, Space, Typography, theme } from 'antd'
import { LockOutlined, MobileOutlined, UserOutlined } from '@ant-design/icons'
import { ConsoleApiError, loginWithErp } from './consoleApi'

const { Title } = Typography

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
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        background: token.colorBgLayout,
      }}
    >
      <Card style={{ width: '100%', maxWidth: 400 }} styles={{ body: { padding: 32 } }}>
        <Space orientation="vertical" size={24} style={{ width: '100%' }}>
          <Space size={12} align="center">
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: token.borderRadiusLG,
                background: token.colorPrimaryBg,
                color: token.colorPrimary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MobileOutlined style={{ fontSize: 20 }} />
            </div>
            <Title level={4} style={{ margin: 0 }}>
              Smart Tools 控制台
            </Title>
          </Space>

          {error && <Alert type="error" showIcon title={error} />}

          <Form<LoginFormValues>
            layout="vertical"
            requiredMark={false}
            onFinish={(values) => void handleFinish(values)}
            autoComplete="on"
          >
            <Form.Item
              name="username"
              label="用户名"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input
                size="large"
                prefix={<UserOutlined />}
                placeholder="请输入用户名"
                autoComplete="username"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                placeholder="请输入密码"
                autoComplete="current-password"
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
              <Button type="primary" htmlType="submit" size="large" block loading={submitting}>
                登录
              </Button>
            </Form.Item>
          </Form>
        </Space>
      </Card>
    </div>
  )
}
