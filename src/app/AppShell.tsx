import {
  AlertOutlined,
  ApiOutlined,
  AppstoreOutlined,
  AuditOutlined,
  EnvironmentOutlined,
  LineChartOutlined,
  LogoutOutlined,
  MenuOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  SettingOutlined,
  SyncOutlined,
  ThunderboltOutlined,
  ToolOutlined,
} from '@ant-design/icons'
import { Button, Drawer, Grid, Layout, Menu, Tooltip } from 'antd'
import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { RealtimeBridge } from '@/app/RealtimeBridge'
import { reconnectActive } from '@/services/realtime'
import { useAuthStore } from '@/stores/authStore'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { useRealtimeStore } from '@/stores/realtimeStore'
import { formatTime, labelize } from '@/utils/format'

const { Header, Sider, Content } = Layout

const CORE_NAV = [
  { to: '/dashboard', label: 'Overview', icon: <AppstoreOutlined /> },
  { to: '/sites', label: 'Sites', icon: <EnvironmentOutlined /> },
  { to: '/devices', label: 'Devices', icon: <ApiOutlined /> },
  { to: '/telemetry', label: 'Telemetry', icon: <LineChartOutlined /> },
  { to: '/alerts', label: 'Alerts', icon: <AlertOutlined /> },
]

const CONTROL_NAV = [
  { to: '/commands', label: 'Command Center', icon: <ThunderboltOutlined /> },
  { to: '/firmware-rollout', label: 'Firmware Rollout', icon: <ToolOutlined /> },
]

const OPS_NAV = [
  { to: '/settings', label: 'Settings', icon: <SettingOutlined /> },
  { to: '/users', label: 'Role Matrix', icon: <SafetyCertificateOutlined /> },
  { to: '/audit-logs', label: 'Audit Logs', icon: <AuditOutlined /> },
]

export function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()
  const screens = Grid.useBreakpoint()
  const isMobile = screens.lg === false
  const [menuOpen, setMenuOpen] = useState(false)
  const theme = usePreferencesStore((state) => state.theme)
  const setTheme = usePreferencesStore((state) => state.setTheme)
  const collapsed = usePreferencesStore((state) => state.sidebarCollapsed)
  const setCollapsed = usePreferencesStore((state) => state.setSidebarCollapsed)
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const lastMessageAt = useRealtimeStore((state) => state.lastMessageAt)

  const allNav = [...CORE_NAV, ...CONTROL_NAV, ...OPS_NAV]
  const currentNav = allNav.find(
    (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`),
  )
  const selected = currentNav?.to ?? '/dashboard'
  const currentLabel = currentNav?.label ?? 'Dashboard'

  const menuItems = [
    {
      type: 'group' as const,
      label: collapsed ? null : <div className="so-sider-section-title">Core Monitoring</div>,
      children: CORE_NAV.map((item) => ({
        key: item.to,
        icon: item.icon,
        label: (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <span>{item.label}</span>
            {item.to === '/alerts' && !collapsed ? (
              <span
                style={{
                  fontFamily: 'var(--so-mono)',
                  fontSize: 10,
                  fontWeight: 600,
                  padding: '1px 6px',
                  borderRadius: 999,
                  background: 'rgba(239, 68, 68, 0.2)',
                  color: 'var(--so-error)',
                }}
              >
                20
              </span>
            ) : null}
          </div>
        ),
      })),
    },
    {
      type: 'group' as const,
      label: collapsed ? null : <div className="so-sider-section-title">Control &amp; Orchestration</div>,
      children: CONTROL_NAV.map((item) => ({
        key: item.to,
        icon: item.icon,
        label: item.label,
      })),
    },
    {
      type: 'group' as const,
      label: collapsed ? null : <div className="so-sider-section-title">Operations</div>,
      children: OPS_NAV.map((item) => ({
        key: item.to,
        icon: item.icon,
        label: item.label,
      })),
    },
  ]

  const go = (key: string) => {
    navigate(key)
    setMenuOpen(false)
  }

  const handleSignOut = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <Layout className="so-shell">
      <RealtimeBridge />
      {isMobile ? null : (
        <Sider
          className="so-sider"
          width={256}
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
        >
          <div className="so-brand">
            <div className="so-brand-logo-wrap">
              <div className="so-brand-icon">SO</div>
              {collapsed ? null : (
                <div className="so-brand-text">
                  <strong>SentinelOps</strong>
                  <span>IoT Fleet OS</span>
                </div>
              )}
            </div>
            {collapsed ? null : <span className="so-brand-version">v2.4.1</span>}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', paddingTop: 8 }}>
            <Menu
              mode="inline"
              selectedKeys={[selected]}
              items={menuItems}
              onClick={({ key }) => go(key)}
            />
          </div>

          {collapsed ? null : (
            <div className="so-sidebar-user">
              <div className="so-user-info">
                <div className="so-avatar-wrap">
                  <div className="so-avatar-img">
                    {user?.name ? user.name.slice(0, 2).toUpperCase() : 'AC'}
                  </div>
                  <span className="so-online-beacon" />
                </div>
                <div className="so-user-names">
                  <span className="so-user-display">{user?.name || 'Alex Chen'}</span>
                  <span className="so-user-role">
                    {user?.role ? `${labelize(user.role)} / Fleet Ops` : 'Lead SRE / Fleet Ops'}
                  </span>
                </div>
              </div>
              <Tooltip title="Sign out">
                <button
                  type="button"
                  className="so-logout-btn"
                  aria-label="Sign out"
                  onClick={handleSignOut}
                >
                  <LogoutOutlined style={{ fontSize: 16 }} />
                </button>
              </Tooltip>
            </div>
          )}
        </Sider>
      )}

      <Layout style={{ background: 'var(--so-bg)' }}>
        <Header className="so-header">
          <div className="so-header-left">
            {isMobile ? (
              <Button
                aria-label="Open navigation"
                icon={<MenuOutlined />}
                onClick={() => setMenuOpen(true)}
                style={{ marginRight: 8 }}
              />
            ) : null}
            <div className="so-header-breadcrumb">
              <span>Fleet Ops</span>
              <span>/</span>
              <span className="so-crumb-active">{currentLabel}</span>
            </div>
            <div className="so-search-box">
              <SearchOutlined className="so-search-icon" />
              <input
                type="text"
                placeholder="Search devices, sites, telemetry..."
                aria-label="Global search"
              />
            </div>
          </div>

          <div className="so-header-actions">
            <Button
              size="small"
              icon={<SyncOutlined />}
              aria-label="Reconnect live stream"
              onClick={() => reconnectActive()}
              title={`Last message: ${formatTime(lastMessageAt)}`}
            >
              Sync
            </Button>

            <Button
              size="small"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </Button>

            {isMobile ? (
              <Button
                size="small"
                icon={<LogoutOutlined />}
                aria-label="Sign out"
                onClick={handleSignOut}
              />
            ) : null}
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
          items={menuItems}
          onClick={({ key }) => go(key)}
        />
      </Drawer>
    </Layout>
  )
}
