import { Button, Switch, Tag } from 'antd'
import {
  AppstoreOutlined,
  ControlOutlined,
  LockOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/PageHeader'
import { usePermission } from '@/hooks/usePermission'
import { useAuthStore } from '@/stores/authStore'
import { usePreferencesStore, type WidgetKey } from '@/stores/preferencesStore'
import { labelize } from '@/utils/format'

const WIDGETS: { key: WidgetKey; label: string; desc: string }[] = [
  { key: 'kpis', label: 'KPI Summary Cards', desc: 'Real-time telemetry counters (Fleet Total, Online, Offline, Alerts)' },
  { key: 'status', label: 'Device Status Chart', desc: 'Fleet health distribution donut and ratio visualization' },
  { key: 'telemetry', label: 'Telemetry Stream Chart', desc: 'Multi-series live aggregate metric frequency plot' },
  { key: 'alerts', label: 'Alert Summary Breakdown', desc: 'Active incidents ranked by severity and response urgency' },
  { key: 'live', label: 'Live Event Feed', desc: 'Real-time WebSocket event ingestion pipeline stream' },
]

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user)
  const canSeeRoles = usePermission('users:read')
  const theme = usePreferencesStore((state) => state.theme)
  const setTheme = usePreferencesStore((state) => state.setTheme)
  const collapsed = usePreferencesStore((state) => state.sidebarCollapsed)
  const setCollapsed = usePreferencesStore((state) => state.setSidebarCollapsed)
  const notifications = usePreferencesStore((state) => state.notificationsEnabled)
  const setNotifications = usePreferencesStore((state) => state.setNotificationsEnabled)
  const widgets = usePreferencesStore((state) => state.widgets)
  const setWidget = usePreferencesStore((state) => state.setWidget)

  return (
    <section>
      <PageHeader
        title="Settings & Fleet Configuration"
        description="Local operator console preferences, workspace telemetry widgets, and role access guardrails"
        crumbs={[{ label: 'Settings' }]}
        clusterTag="CLUSTER: US-EAST-ORCH-01 · REV-9842"
        extra={
          canSeeRoles ? (
            <Link to="/users">
              <Button icon={<LockOutlined />} aria-label="Open role matrix">
                Role matrix
              </Button>
            </Link>
          ) : null
        }
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* User Profile & Demo Session Card */}
        <div className="so-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 'var(--so-radius)',
                  background: 'var(--so-surface)',
                  border: '1px solid var(--so-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--so-primary-tint)',
                }}
              >
                <UserOutlined />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Active Session Identity</h2>
                <span style={{ fontSize: 12, color: 'var(--so-muted)' }}>Local sandbox credentials stored in memory</span>
              </div>
            </div>
            <Tag color="cyan" style={{ fontFamily: 'var(--so-mono)', fontSize: 11 }}>
              <SafetyCertificateOutlined style={{ marginRight: 4 }} />
              ROLE: {user ? user.role.toUpperCase() : 'ANONYMOUS'}
            </Tag>
          </div>

          <dl className="so-definition" style={{ background: 'var(--so-surface-lowest)', padding: 16, borderRadius: 'var(--so-radius)' }}>
            <div>
              <dt>Signed In As</dt>
              <dd style={{ fontWeight: 600 }}>{user?.name || 'Guest Operator'}</dd>
            </div>
            <div>
              <dt>Assigned Role</dt>
              <dd className="so-mono" style={{ color: 'var(--so-secondary)' }}>
                {user ? labelize(user.role) : '—'}
              </dd>
            </div>
            <div>
              <dt>Fleet API Guardrail Mode</dt>
              <dd className="so-mono">Demo Session (Mock & Hybrid)</dd>
            </div>
          </dl>
          <p className="so-muted" style={{ margin: '12px 0 0', fontSize: 11 }}>
            Sign-in is a demo session stored locally in browser storage. It does not protect the Fleet API.
          </p>
        </div>

        {/* Display & Interface Preferences */}
        <div className="so-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--so-radius)',
                background: 'var(--so-surface)',
                border: '1px solid var(--so-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--so-secondary)',
              }}
            >
              <ControlOutlined />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Console Display & Layout</h2>
              <span style={{ fontSize: 12, color: 'var(--so-muted)' }}>High-density workspace customization</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="so-live-row">
              <div>
                <strong style={{ display: 'block', fontSize: 13, color: 'var(--so-text)' }}>Interface Theme</strong>
                <span style={{ fontSize: 12, color: 'var(--so-muted)' }}>Midnight Obsidian dark operations palette</span>
              </div>
              <Switch
                checked={theme === 'dark'}
                aria-label="Dark theme"
                checkedChildren="Dark"
                unCheckedChildren="Light"
                onChange={(checked) => setTheme(checked ? 'dark' : 'light')}
              />
            </div>

            <div className="so-live-row">
              <div>
                <strong style={{ display: 'block', fontSize: 13, color: 'var(--so-text)' }}>Compact Sidebar Navigation</strong>
                <span style={{ fontSize: 12, color: 'var(--so-muted)' }}>Collapse navigation drawer to maximize telemetry viewport</span>
              </div>
              <Switch
                checked={collapsed}
                aria-label="Collapse sidebar"
                onChange={setCollapsed}
              />
            </div>

            <div className="so-live-row">
              <div>
                <strong style={{ display: 'block', fontSize: 13, color: 'var(--so-text)' }}>Live Alert Push Notifications</strong>
                <span style={{ fontSize: 12, color: 'var(--so-muted)' }}>Surface high-priority browser notifications on critical events</span>
              </div>
              <Switch
                checked={notifications}
                aria-label="Alert notifications"
                onChange={setNotifications}
              />
            </div>
          </div>
        </div>

        {/* Overview Widgets */}
        <div className="so-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--so-radius)',
                background: 'var(--so-surface)',
                border: '1px solid var(--so-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--so-tertiary)',
              }}
            >
              <AppstoreOutlined />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Overview Dashboard Widgets</h2>
              <span style={{ fontSize: 12, color: 'var(--so-muted)' }}>Toggle components visible on the main monitoring cockpit</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {WIDGETS.map((widget) => (
              <div key={widget.key} className="so-live-row">
                <div>
                  <strong style={{ display: 'block', fontSize: 13, color: 'var(--so-text)' }}>{widget.label}</strong>
                  <span style={{ fontSize: 12, color: 'var(--so-muted)' }}>{widget.desc}</span>
                </div>
                <Switch
                  checked={widgets[widget.key]}
                  aria-label={widget.label}
                  onChange={(checked) => setWidget(widget.key, checked)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
