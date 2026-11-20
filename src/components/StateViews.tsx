import { Button, Empty, Skeleton } from 'antd'
import type { ReactNode } from 'react'
import { ApiError, canRetryError } from '@/utils/errors'

export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="so-card" aria-busy="true" aria-live="polite">
      <Skeleton active paragraph={{ rows }} />
    </div>
  )
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="so-state">
      <Empty description={description ? `${title}. ${description}` : title} />
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const apiError = error instanceof ApiError ? error : null
  const title = apiError?.isNotFound
    ? 'Not found'
    : apiError?.isNetwork
      ? 'Network problem'
      : apiError?.isValidation
        ? 'Request was rejected'
        : 'Could not load data'
  const retry = onRetry && canRetryError(error)
  return (
    <div className="so-state" role="alert">
      <Empty description={apiError?.message || title} />
      {retry ? (
        <Button onClick={onRetry} style={{ marginTop: 12 }}>
          Retry
        </Button>
      ) : null}
    </div>
  )
}

type QueryStateProps = {
  isLoading: boolean
  error: unknown
  isEmpty?: boolean
  onRetry?: () => void
  emptyTitle?: string
  emptyDescription?: string
  children: ReactNode
}

export function QueryState({
  isLoading,
  error,
  isEmpty,
  onRetry,
  emptyTitle = 'Nothing to show',
  emptyDescription,
  children,
}: QueryStateProps) {
  if (isLoading) return <LoadingSkeleton />
  if (error) return <ErrorState error={error} onRetry={onRetry} />
  if (isEmpty) return <EmptyState title={emptyTitle} description={emptyDescription} />
  return children
}
