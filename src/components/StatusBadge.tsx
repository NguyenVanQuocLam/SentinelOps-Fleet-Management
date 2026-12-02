import { memo } from 'react'
import { labelize } from '@/utils/format'

type StatusBadgeProps = {
  value?: string | null
  showDot?: boolean
}

export const StatusBadge = memo(function StatusBadge({ value, showDot = true }: StatusBadgeProps) {
  if (!value) return <span className="so-muted">—</span>

  const lower = value.toLowerCase()
  let variant = 'is-neutral'

  if (['online', 'healthy', 'resolved', 'good', 'active'].includes(lower)) {
    variant = 'is-online'
  } else if (['warning', 'degraded', 'acknowledged', 'maintenance', 'suspect'].includes(lower)) {
    variant = 'is-warning'
  } else if (['critical', 'offline', 'error', 'failed', 'open', 'decommissioned'].includes(lower)) {
    variant = 'is-critical'
  } else if (['info', 'sent', 'provisioning', 'connected', 'connecting'].includes(lower)) {
    variant = 'is-info'
  }

  return (
    <span className={`so-badge ${variant}`}>
      {showDot ? <span className="so-badge-dot" /> : null}
      <span>{labelize(value)}</span>
    </span>
  )
})
