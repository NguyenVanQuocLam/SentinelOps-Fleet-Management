import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/services/resources', () => {
  const page = { data: [], meta: { page: 1, limit: 20, total: 0, pages: 0 } }
  return {
    devicesService: { list: vi.fn().mockResolvedValue(page) },
    commandsService: {
      list: vi.fn().mockResolvedValue(page),
      create: vi.fn().mockResolvedValue({
        id: 1,
        created_at: '',
        updated_at: '',
        device_id: 1,
        action: 'report_now',
        status: 'acked',
      }),
    },
  }
})

import CommandsPage from '@/features/commands/CommandsPage'
import { commandsService } from '@/services/resources'
import { TestProviders } from '@/test/render'
import { useAuthStore } from '@/stores/authStore'

describe('command form', () => {
  it('shows validation and does not submit an empty command', async () => {
    useAuthStore.setState({
      user: { email: 'operator@sentinelops.local', name: 'Owen Operator', role: 'operator' },
    })
    const user = userEvent.setup()
    render(
      <TestProviders>
        <CommandsPage />
      </TestProviders>,
    )
    await user.click(screen.getByRole('button', { name: 'Send command' }))
    expect(await screen.findByText('Select a device.')).toBeInTheDocument()
    expect(commandsService.create).not.toHaveBeenCalled()
  })
})
