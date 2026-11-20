import type { ReactNode } from 'react'
import { QueryState } from '@/components/StateViews'

type ChartCardProps = {
  title: string
  extra?: ReactNode
  isLoading: boolean
  error: unknown
  isEmpty: boolean
  onRetry?: () => void
  emptyTitle?: string
  children: ReactNode
}

export function ChartCard({
  title,
  extra,
  isLoading,
  error,
  isEmpty,
  onRetry,
  emptyTitle = 'No data in this range',
  children,
}: ChartCardProps) {
  return (
    <section className="so-card" aria-label={title}>
      <div className="so-page-header" style={{ marginBottom: 8 }}>
        <h2 style={{ margin: 0, fontSize: 18 }}>{title}</h2>
        {extra}
      </div>
      <QueryState
        isLoading={isLoading}
        error={error}
        isEmpty={isEmpty}
        onRetry={onRetry}
        emptyTitle={emptyTitle}
      >
        {children}
      </QueryState>
    </section>
  )
}
