import { memo } from 'react'
import { Skeleton } from 'antd'
import { formatNumber } from '@/utils/format'

type MetricCardProps = {
  label: string
  value?: number | string | null
  hint?: string
  loading?: boolean
}

export const MetricCard = memo(function MetricCard({ label, value, hint, loading }: MetricCardProps) {
  return (
    <article className="so-card" aria-busy={loading || undefined}>
      <div className="so-muted">{label}</div>
      {loading ? (
        <Skeleton.Input active style={{ width: 96, marginTop: 12 }} />
      ) : (
        <p className="so-metric-value">{typeof value === 'number' ? formatNumber(value) : (value ?? '—')}</p>
      )}
      {hint ? <div className="so-muted">{hint}</div> : null}
    </article>
  )
})
