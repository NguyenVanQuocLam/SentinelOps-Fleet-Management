import { LockOutlined, MailOutlined, SafetyCertificateOutlined } from '@ant-design/icons'
import { Button, Card, Form, Input } from 'antd'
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

  const fillAccount = (email: string, pass: string) => {
    form.setFieldsValue({ email, password: pass })
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'radial-gradient(ellipse at 50% 20%, #0d2238 0%, #051424 70%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-15%',
          left: '30%',
          width: '40vw',
          height: '40vw',
          background: 'rgba(77, 142, 255, 0.08)',
          borderRadius: '50%',
          filter: 'blur(80px)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ textAlign: 'center', marginBottom: 28, zIndex: 1 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '4px 12px',
            borderRadius: 999,
            background: 'var(--so-surface-low)',
            border: '1px solid var(--so-border)',
            marginBottom: 16,
          }}
        >
          <span className="so-pulse-dot" />
          <span style={{ fontFamily: 'var(--so-mono)', fontSize: 11, color: 'var(--so-secondary)' }}>
            FLEET CLUSTER AUTHENTICATION v2.4
          </span>
        </div>
        <h1
          style={{
            margin: '0 0 6px',
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: 'var(--so-text)',
          }}
        >
          SentinelOps
        </h1>
        <p style={{ margin: 0, color: 'var(--so-text-variant)', fontSize: 13 }}>
          High-Density IoT Fleet Visibility & Edge Orchestration
        </p>
      </div>

      <Card
        style={{
          width: 'min(440px, 100%)',
          background: 'var(--so-surface-low)',
          borderColor: 'var(--so-border)',
          borderRadius: 'var(--so-radius-lg)',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)',
          zIndex: 1,
        }}
      >
        <div style={{ marginBottom: 18 }}>
          <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: 'var(--so-muted)', letterSpacing: '0.04em' }}>
            Quick Demo Accounts (1-Click Fill)
          </span>
          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillAccount(acc.email, acc.password)}
                style={{
                  flex: 1,
                  padding: '6px 8px',
                  borderRadius: 4,
                  background: 'var(--so-surface)',
                  border: '1px solid var(--so-border)',
                  color: 'var(--so-text)',
                  cursor: 'pointer',
                  fontSize: 11,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ fontWeight: 600, color: acc.role === 'admin' ? 'var(--so-primary-tint)' : acc.role === 'operator' ? 'var(--so-secondary)' : 'var(--so-tertiary)' }}>
                  {acc.role.toUpperCase()}
                </span>
                <span style={{ fontFamily: 'var(--so-mono)', fontSize: 10, color: 'var(--so-muted)' }}>
                  {acc.role}123
                </span>
              </button>
            ))}
          </div>
        </div>

        <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item
            label={<span style={{ fontSize: 12, fontWeight: 500, color: 'var(--so-text-variant)' }}>Operator Email</span>}
            name="email"
            rules={[{ required: true, type: 'email', message: 'Enter a demo email.' }]}
          >
            <Input
              prefix={<MailOutlined style={{ color: 'var(--so-muted)' }} />}
              autoComplete="username"
              aria-label="Email"
              placeholder="e.g. admin@sentinelops.io"
              style={{ height: 38, fontSize: 13 }}
            />
          </Form.Item>

          <Form.Item
            label={<span style={{ fontSize: 12, fontWeight: 500, color: 'var(--so-text-variant)' }}>Access Token / Password</span>}
            name="password"
            rules={[{ required: true, message: 'Enter the demo password.' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: 'var(--so-muted)' }} />}
              autoComplete="current-password"
              aria-label="Password"
              placeholder="e.g. admin123"
              style={{ height: 38, fontSize: 13 }}
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            style={{
              height: 38,
              fontSize: 13,
              fontWeight: 600,
              background: 'var(--so-primary)',
              boxShadow: '0 2px 10px rgba(77, 142, 255, 0.35)',
              marginTop: 4,
            }}
          >
            Sign in
          </Button>
        </Form>

        <div
          style={{
            marginTop: 18,
            paddingTop: 14,
            borderTop: '1px solid var(--so-border)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            color: 'var(--so-muted)',
            fontSize: 11,
          }}
        >
          <SafetyCertificateOutlined style={{ color: 'var(--so-tertiary)', fontSize: 14 }} />
          <span>Demo session isolated to this browser. Fleet API data is simulated.</span>
        </div>
      </Card>
    </main>
  )
}
