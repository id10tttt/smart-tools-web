import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, Card, Flex, Form, Input, Space, Typography, theme } from 'antd'
import { LockOutlined, UserOutlined } from '@ant-design/icons'
import { loginWithErp } from '../../api/auth'
import { ConsoleApiError } from '../../api/client'
import { BrandLogo } from '../../components/BrandLogo'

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
    <Flex
      align="center"
      justify="center"
      style={{
        minHeight: '100vh',
        padding: '24px 16px',
        background: token.colorBgLayout,
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth: 400,
          boxShadow: token.boxShadowSecondary,
        }}
        styles={{ body: { padding: 32 } }}
      >
        <Space orientation="vertical" size={24} style={{ width: '100%' }}>
          <Flex vertical align="center" gap={12}>
            <BrandLogo collapsed size={44} />
            <Title level={4} style={{ margin: 0 }}>
              Smart Tools 控制台
            </Title>
          </Flex>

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
                prefix={<UserOutlined style={{ color: token.colorTextQuaternary }} />}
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
                prefix={<LockOutlined style={{ color: token.colorTextQuaternary }} />}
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
    </Flex>
  )
}
