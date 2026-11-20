import type { SiteAddress } from '@/types/fleet'

export function enumOptions(values: readonly string[]) {
  return values.map((value) => ({ value, label: labelize(value) }))
}

export function labelize(value: string): string {
  return value
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function formatTime(value?: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)
}

export function formatAddress(address?: SiteAddress | null): string {
  if (!address) return '—'
  const parts = [address.line1, address.city, address.region, address.country].filter(Boolean)
  return parts.length > 0 ? parts.join(', ') : '—'
}

export function shiftIso(iso: string, deltaMs: number): string {
  const time = new Date(iso).getTime()
  if (Number.isNaN(time)) return iso
  return new Date(time + deltaMs).toISOString()
}

export function parseId(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) return null
  const id = Number(value)
  return id > 0 ? id : null
}
