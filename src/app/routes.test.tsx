import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/services/realtime', () => ({
  FleetConnection: class {
    connect() {}
    dispose() {}
    reconnect() {}
  },
  bindConnection() {},
  reconnectActive() {},
}))

vi.mock('@/services/resources', () => {
  const page = { data: [], meta: { page: 1, limit: 20, total: 0, pages: 0 } }
  const list = vi.fn().mockResolvedValue(page)
  return {
    fetchTotal: vi.fn().mockResolvedValue(3),
    sitesService: { list, get: list, devices: list, create: list, update: list, remove: list },
    devicesService: { list, get: list, readings: list, alerts: list, create: list, update: list, remove: list },
    readingsService: { list },
    alertsService: {
      list,
      get: vi.fn().mockResolvedValue({
        id: 9,
        created_at: '',
        updated_at: '',
        device_id: 2,
        severity: 'warning',
        kind: 'threshold',
        status: 'open',
        message: 'Hot room',
      }),
      update: vi.fn().mockResolvedValue({
        id: 9,
        created_at: '',
        updated_at: '',
        device_id: 2,
        severity: 'warning',
        kind: 'threshold',
        status: 'acknowledged',
        message: 'Hot room',
      }),
    },
    commandsService: { list, create: vi.fn() },
  }
})

import { AppRoutes } from '@/app/routes'
import { alertsService } from '@/services/resources'
import { TestProviders } from '@/test/render'
import { useAuthStore } from '@/stores/authStore'

describe('auth and alert flows', () => {
  it('sends an anonymous visitor to the demo sign-in', async () => {
    useAuthStore.setState({ user: null })
    render(
      <TestProviders route="/devices">
        <AppRoutes />
      </TestProviders>,
    )
    expect(await screen.findByLabelText('Email')).toBeInTheDocument()
  })

  it('returns a viewer to the requested page and hides site writes', async () => {
    useAuthStore.setState({ user: null })
    const user = userEvent.setup()
    render(
      <TestProviders route="/sites">
        <AppRoutes />
      </TestProviders>,
    )
    await user.type(await screen.findByLabelText('Email'), 'viewer@sentinelops.local')
    await user.type(screen.getByLabelText('Password'), 'viewer123')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('heading', { name: 'Sites' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Create site' })).not.toBeInTheDocument()
  })

  it('blocks a viewer from the role matrix', async () => {
    useAuthStore.setState({
      user: { email: 'viewer@sentinelops.local', name: 'Vera Viewer', role: 'viewer' },
    })
    render(
      <TestProviders route="/users">
        <AppRoutes />
      </TestProviders>,
    )
    expect(await screen.findByText('This role cannot open that page')).toBeInTheDocument()
  })

  it('asks before acknowledging an alert and then patches it', async () => {
    useAuthStore.setState({
      user: { email: 'admin@sentinelops.local', name: 'Avery Admin', role: 'admin' },
    })
    const user = userEvent.setup()
    render(
      <TestProviders route="/alerts/9">
        <AppRoutes />
      </TestProviders>,
    )
    await user.click(await screen.findByRole('button', { name: 'Acknowledge' }))
    await user.click(await screen.findByRole('button', { name: 'Confirm' }))
    expect(alertsService.update).toHaveBeenCalledWith(9, {
      status: 'acknowledged',
      acknowledged_by: 'Avery Admin',
    })
  })
})
