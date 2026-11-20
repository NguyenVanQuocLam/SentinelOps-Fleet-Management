import { Button, Switch } from 'antd'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/PageHeader'
import { usePermission } from '@/hooks/usePermission'
import { useAuthStore } from '@/stores/authStore'
import { usePreferencesStore, type WidgetKey } from '@/stores/preferencesStore'
import { labelize } from '@/utils/format'

const WIDGETS: { key: WidgetKey; label: string }[] = [
  { key: 'kpis', label: 'KPI cards' },
  { key: 'status', label: 'Device status chart' },
  { key: 'telemetry', label: 'Telemetry chart' },
  { key: 'alerts', label: 'Alert summary' },
  { key: 'live', label: 'Live event list' },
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
        title="Settings"
        description="Preferences stay in this browser. They are not sent to the Fleet API."
        crumbs={[{ label: 'Settings' }]}
        extra={
          canSeeRoles ? (
            <Link to="/users">
              <Button aria-label="Open role matrix">Role matrix</Button>
            </Link>
          ) : null
        }
      />
      <div className="so-card">
        <dl className="so-definition">
          <dt>Signed in</dt>
          <dd>
            {user?.name} · {user ? labelize(user.role) : '—'}
          </dd>
          <dt>Theme</dt>
          <dd>
            <Switch
              checked={theme === 'dark'}
              aria-label="Dark theme"
              checkedChildren="Dark"
              unCheckedChildren="Light"
              onChange={(checked) => setTheme(checked ? 'dark' : 'light')}
            />
          </dd>
          <dt>Sidebar</dt>
          <dd>
            <Switch
              checked={collapsed}
              aria-label="Collapse sidebar"
              onChange={setCollapsed}
            />
          </dd>
          <dt>Alert notifications</dt>
          <dd>
            <Switch
              checked={notifications}
              aria-label="Alert notifications"
              onChange={setNotifications}
            />
          </dd>
        </dl>
        <h2>Overview widgets</h2>
        {WIDGETS.map((widget) => (
          <div key={widget.key} className="so-live-row">
            <span>{widget.label}</span>
            <Switch
              checked={widgets[widget.key]}
              aria-label={widget.label}
              onChange={(checked) => setWidget(widget.key, checked)}
            />
          </div>
        ))}
        <p className="so-muted">
          Sign-in is a demo session stored locally. It does not protect the Fleet API.
        </p>
      </div>
    </section>
  )
}
