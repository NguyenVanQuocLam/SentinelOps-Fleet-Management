import { Button, Card, Form, Input, Typography } from 'antd'
import { useLocation, useNavigate } from 'react-router-dom'
import { DEMO_ACCOUNTS } from '@/constants/demoAccounts'
import { useAuthStore } from '@/stores/authStore'

type LoginValues = { email: string; password: string }

export default function LoginPage() {
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from || '/dashboard'
  const [form] = Form.useForm<LoginValues>()

  const onFinish = (values: LoginValues) => {
    const ok = login(values.email, values.password)
    if (!ok) {
      form.setFields([{ name: 'password', errors: ['Unknown demo account.'] }])
      return
    }
    navigate(from, { replace: true })
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
      }}
    >
      <Card title="Sign in to SentinelOps" style={{ width: 'min(440px, 100%)' }}>
        <p className="so-muted">
          Demo session only. Passwords live in the browser and do not authenticate the Fleet API.
          The API itself is a public simulated dataset.
        </p>
        <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item
            label="Email"
            name="email"
            rules={[{ required: true, type: 'email', message: 'Enter a demo email.' }]}
          >
            <Input autoComplete="username" aria-label="Email" />
          </Form.Item>
          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: 'Enter the demo password.' }]}
          >
            <Input.Password autoComplete="current-password" aria-label="Password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Sign in
          </Button>
        </Form>
        <Typography.Paragraph style={{ marginTop: 16, marginBottom: 0 }}>
          {DEMO_ACCOUNTS.map((account) => (
            <span key={account.email} style={{ display: 'block' }}>
              {account.role}: {account.email} / {account.password}
            </span>
          ))}
        </Typography.Paragraph>
      </Card>
    </main>
  )
}
