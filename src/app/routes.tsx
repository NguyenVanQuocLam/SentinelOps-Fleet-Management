import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/app/AppShell'
import { ProtectedRoute, RequirePermission } from '@/app/ProtectedRoute'
import { LoadingSkeleton } from '@/components/StateViews'
import { usePermission } from '@/hooks/usePermission'
import LoginPage from '@/features/auth/LoginPage'
import UnauthorizedPage from '@/features/auth/UnauthorizedPage'
import NotFoundPage from '@/pages/NotFoundPage'

const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'))
const SitesPage = lazy(() => import('@/features/sites/SitesPage'))
const SiteDetailPage = lazy(() => import('@/features/sites/SiteDetailPage'))
const DevicesPage = lazy(() => import('@/features/devices/DevicesPage'))
const DeviceDetailPage = lazy(() => import('@/features/devices/DeviceDetailPage'))
const TelemetryPage = lazy(() => import('@/features/telemetry/TelemetryPage'))
const AlertsPage = lazy(() => import('@/features/alerts/AlertsPage'))
const AlertDetailPage = lazy(() => import('@/features/alerts/AlertDetailPage'))
const CommandsPage = lazy(() => import('@/features/commands/CommandsPage'))
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'))
const RoleMatrixPage = lazy(() => import('@/features/users/RoleMatrixPage'))

function UsersRoute() {
  const allowed = usePermission('users:read')
  return (
    <RequirePermission allowed={allowed}>
      <RoleMatrixPage />
    </RequirePermission>
  )
}

export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingSkeleton rows={6} />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/sites" element={<SitesPage />} />
            <Route path="/sites/:id" element={<SiteDetailPage />} />
            <Route path="/devices" element={<DevicesPage />} />
            <Route path="/devices/:id" element={<DeviceDetailPage />} />
            <Route path="/telemetry" element={<TelemetryPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/alerts/:id" element={<AlertDetailPage />} />
            <Route path="/commands" element={<CommandsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/users" element={<UsersRoute />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
