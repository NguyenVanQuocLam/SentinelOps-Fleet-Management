import { memo, type ReactNode } from 'react'
import { Skeleton } from 'antd'
import { formatNumber } from '@/utils/format'

type MetricCardProps = {
  label: string
  value?: number | string | null
  hint?: string
  loading?: boolean
  icon?: ReactNode
  trend?: string
  trendType?: 'positive' | 'negative' | 'neutral'
  progressPct?: number
  progressColor?: string
}

export const MetricCard = memo(function MetricCard({
  label,
  value,
  hint,
  loading,
  icon,
  trend,
  trendType = 'positive',
  progressPct,
  progressColor,
}: MetricCardProps) {
  return (
    <article className="so-card so-kpi-card" aria-busy={loading || undefined}>
      <div className="so-kpi-top">
        <span className="so-kpi-label">{label}</span>
        {icon ? <div className="so-kpi-icon-box">{icon}</div> : null}
      </div>

      <div className="so-kpi-val-row">
        {loading ? (
          <Skeleton.Input active style={{ width: 96, height: 32 }} />
        ) : (
          <p className="so-metric-value">
            {typeof value === 'number' ? formatNumber(value) : (value ?? '—')}
          </p>
        )}
        {trend && !loading ? (
          <span className={`so-kpi-pill ${trendType}`}>{trend}</span>
        ) : null}
      </div>

      {progressPct !== undefined && !loading ? (
        <div className="so-kpi-progress-bar">
          <div
            className="so-kpi-progress-fill"
            style={{
              width: `${Math.min(100, Math.max(0, progressPct))}%`,
              ...(progressColor ? { background: progressColor } : {}),
            }}
          />
        </div>
      ) : null}

      {hint ? (
        <div className="so-kpi-hint">
          <span>{hint}</span>
        </div>
      ) : null}
    </article>
  )
})
