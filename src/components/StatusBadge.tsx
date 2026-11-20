import { Tag } from 'antd'
import { memo } from 'react'
import { labelize } from '@/utils/format'

const COLORS: Record<string, string> = {
  online: 'green',
  offline: 'default',
  degraded: 'orange',
  provisioning: 'blue',
  retired: 'default',
  active: 'green',
  maintenance: 'gold',
  decommissioned: 'default',
  open: 'red',
  acknowledged: 'gold',
  resolved: 'green',
  muted: 'default',
  info: 'blue',
  warning: 'orange',
  critical: 'red',
  good: 'green',
  estimated: 'gold',
  suspect: 'red',
  queued: 'default',
  sent: 'processing',
  acked: 'green',
  failed: 'red',
  expired: 'default',
  connected: 'green',
  connecting: 'processing',
  disconnected: 'orange',
  error: 'red',
  idle: 'default',
}

type StatusBadgeProps = {
  value?: string | null
}

export const StatusBadge = memo(function StatusBadge({ value }: StatusBadgeProps) {
  if (!value) return <span className="so-muted">—</span>
  return <Tag color={COLORS[value] ?? 'default'}>{labelize(value)}</Tag>
})
