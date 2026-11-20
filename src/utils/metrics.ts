import type { MetricValue, Reading } from '@/types/fleet'
import { formatNumber, labelize } from '@/utils/format'

export function numericMetricKeys(readings: Reading[]): string[] {
  const keys = new Set<string>()
  for (const reading of readings) {
    for (const [key, value] of Object.entries(reading.metrics ?? {})) {
      if (typeof value === 'number' && Number.isFinite(value)) keys.add(key)
    }
  }
  return [...keys].sort()
}

export type ChartPoint = {
  recordedAt: string
  value: number
}

export function chartPoints(readings: Reading[], metric: string): ChartPoint[] {
  const points: ChartPoint[] = []
  for (const reading of readings) {
    const value = reading.metrics?.[metric]
    if (typeof value !== 'number' || !Number.isFinite(value)) continue
    if (!reading.recorded_at) continue
    points.push({ recordedAt: reading.recorded_at, value })
  }
  return points.sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))
}

export function metricSummary(metrics: Record<string, MetricValue> | undefined): string {
  const entries = Object.entries(metrics ?? {})
  if (entries.length === 0) return '—'
  return entries
    .map(([key, value]) => {
      const rendered = typeof value === 'boolean' ? (value ? 'yes' : 'no') : formatNumber(value)
      return `${labelize(key)} ${rendered}`
    })
    .join(' · ')
}
