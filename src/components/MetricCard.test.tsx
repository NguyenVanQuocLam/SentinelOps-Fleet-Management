import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MetricCard } from '@/components/MetricCard'
import { StatusBadge } from '@/components/StatusBadge'
import { FilterToolbar } from '@/components/FilterToolbar'

describe('shared components', () => {
  it('shows a metric value and a loading state', () => {
    const { rerender } = render(<MetricCard label="Sites" value={40} />)
    expect(screen.getByText('Sites')).toBeInTheDocument()
    expect(screen.getByText('40')).toBeInTheDocument()
    rerender(<MetricCard label="Sites" loading />)
    expect(screen.getByRole('article')).toHaveAttribute('aria-busy', 'true')
  })

  it('labels a known status', () => {
    render(<StatusBadge value="critical" />)
    expect(screen.getByText('Critical')).toBeInTheDocument()
  })

  it('exposes a named search box and clear action', () => {
    const onSearch = viSearch()
    render(
      <FilterToolbar
        searchLabel="Search devices"
        searchValue=""
        onSearchChange={onSearch.fn}
        onClear={onSearch.clear}
      />,
    )
    expect(screen.getByLabelText('Search devices')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument()
  })
})

function viSearch() {
  return { fn: () => undefined, clear: () => undefined }
}
