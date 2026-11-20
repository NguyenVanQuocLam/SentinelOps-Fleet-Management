import {
  AlertOutlined,
  ApiOutlined,
  DashboardOutlined,
  EnvironmentOutlined,
  LineChartOutlined,
  LogoutOutlined,
  MenuOutlined,
  SettingOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { Button, Drawer, Grid, Layout, Menu } from 'antd'
import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { RealtimeBridge } from '@/app/RealtimeBridge'
import { StatusBadge } from '@/components/StatusBadge'
import { reconnectActive } from '@/services/realtime'
import { useAuthStore } from '@/stores/authStore'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { useRealtimeStore } from '@/stores/realtimeStore'
import { formatTime, labelize } from '@/utils/format'

const { Header, Sider, Content } = Layout

const NAV = [
  { to: '/dashboard', label: 'Overview', icon: <DashboardOutlined /> },
  { to: '/sites', label: 'Sites', icon: <EnvironmentOutlined /> },
  { to: '/devices', label: 'Devices', icon: <ApiOutlined /> },
  { to: '/telemetry', label: 'Telemetry', icon: <LineChartOutlined /> },
  { to: '/alerts', label: 'Alerts', icon: <AlertOutlined /> },
  { to: '/commands', label: 'Commands', icon: <ThunderboltOutlined /> },
  { to: '/settings', label: 'Settings', icon: <SettingOutlined /> },
]

export function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()
  const screens = Grid.useBreakpoint()
  const isMobile = screens.lg === false
  const [menuOpen, setMenuOpen] = useState(false)
  const theme = usePreferencesStore((state) => state.theme)
  const collapsed = usePreferencesStore((state) => state.sidebarCollapsed)
  const setCollapsed = usePreferencesStore((state) => state.setSidebarCollapsed)
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const status = useRealtimeStore((state) => state.status)
  const lastMessageAt = useRealtimeStore((state) => state.lastMessageAt)

  const selected =
    NAV.find((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`))
      ?.to ?? ''

  const items = NAV.map((item) => ({
    key: item.to,
    icon: item.icon,
    label: item.label,
  }))

  const go = (key: string) => {
    navigate(key)
    setMenuOpen(false)
  }

  return (
    <Layout className="so-shell" style={{ background: 'var(--so-bg)' }}>
      <RealtimeBridge />
      {isMobile ? null : (
        <Sider
          className="so-sider"
          theme={theme}
          width={232}
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          style={{ background: 'var(--so-surface)' }}
        >
          <div className="so-brand">
            <strong>{collapsed ? 'SO' : 'SentinelOps'}</strong>
            {collapsed ? null : <span>Fleet dashboard</span>}
          </div>
          <Menu
            mode="inline"
            theme={theme}
            selectedKeys={[selected]}
            items={items}
            onClick={({ key }) => go(key)}
            style={{ background: 'transparent', borderInlineEnd: 0 }}
          />
        </Sider>
      )}
      <Layout style={{ background: 'var(--so-bg)' }}>
        <Header className="so-header">
          <div className="so-header-actions">
            {isMobile ? (
              <Button
                aria-label="Open navigation"
                icon={<MenuOutlined />}
                onClick={() => setMenuOpen(true)}
              />
            ) : null}
            <StatusBadge value={status} />
            <span className="so-muted">Last live {formatTime(lastMessageAt)}</span>
          </div>
          <div className="so-header-actions">
            <Button aria-label="Reconnect live stream" onClick={() => reconnectActive()}>
              Reconnect
            </Button>
            <span>{user ? `${user.name} · ${labelize(user.role)}` : ''}</span>
            <Button
              aria-label="Sign out"
              icon={<LogoutOutlined />}
              onClick={() => {
                logout()
                navigate('/login', { replace: true })
              }}
            >
              Sign out
            </Button>
          </div>
        </Header>
        <Content className="so-content">
          <Outlet />
        </Content>
      </Layout>
      <Drawer
        title="SentinelOps"
        placement="left"
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        styles={{ body: { padding: 0 } }}
      >
        <Menu
          mode="inline"
          selectedKeys={[selected]}
          items={items}
          onClick={({ key }) => go(key)}
        />
      </Drawer>
    </Layout>
  )
}
