import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DataTable } from '@/components/DataTable'
import { ApiError } from '@/utils/errors'
import { TestProviders } from '@/test/render'

describe('DataTable', () => {
  it('shows rows', () => {
    render(
      <TestProviders>
        <DataTable<{ id: number; serial: string }>
          rowKey="id"
          rows={[{ id: 1, serial: 'TH-1' }]}
          columns={[{ title: 'Serial', dataIndex: 'serial' }]}
          isLoading={false}
          error={null}
          emptyTitle="Empty"
        />
      </TestProviders>,
    )
    expect(screen.getByText('TH-1')).toBeInTheDocument()
  })

  it('shows an empty state', () => {
    render(
      <TestProviders>
        <DataTable<{ id: number }>
          rowKey="id"
          rows={[]}
          columns={[]}
          isLoading={false}
          error={null}
          emptyTitle="No devices match"
        />
      </TestProviders>,
    )
    expect(screen.getByText('No devices match')).toBeInTheDocument()
  })

  it('offers retry for a server error and withholds it for not found', () => {
    const { rerender } = render(
      <TestProviders>
        <DataTable<{ id: number }>
          rowKey="id"
          rows={[]}
          columns={[]}
          isLoading={false}
          error={new ApiError('down', { status: 503 })}
          onRetry={() => undefined}
          emptyTitle="Empty"
        />
      </TestProviders>,
    )
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
    rerender(
      <TestProviders>
        <DataTable<{ id: number }>
          rowKey="id"
          rows={[]}
          columns={[]}
          isLoading={false}
          error={new ApiError('missing', { status: 404 })}
          onRetry={() => undefined}
          emptyTitle="Empty"
        />
      </TestProviders>,
    )
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument()
  })
})
