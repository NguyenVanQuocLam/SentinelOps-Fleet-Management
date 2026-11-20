import type { ListParams } from '@/types/api'

export function cleanParams(params: ListParams): Record<string, string | number | boolean> {
  const next: Record<string, string | number | boolean> = {}
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue
    next[key] = value
  }
  return next
}

export function uniqueById<T extends { id: number }>(items: T[]): T[] {
  const seen = new Set<number>()
  const next: T[] = []
  for (const item of items) {
    if (seen.has(item.id)) continue
    seen.add(item.id)
    next.push(item)
  }
  return next
}

export type DeviceQueryInput = {
  page: number
  limit: number
  q?: string
  type?: string
  status?: string
  siteId?: number
  sort?: string
}

export function deviceListParams(input: DeviceQueryInput): ListParams {
  return {
    page: input.page,
    limit: input.limit,
    q: input.q?.trim() || undefined,
    type: input.type || undefined,
    status: input.status || undefined,
    site_id: input.siteId,
    sort: input.sort,
    expand: 'site',
  }
}

export type ReadingQueryInput = {
  page?: number
  limit: number
  deviceId?: number
  siteId?: number
  quality?: string
  q?: string
  from?: string
  to?: string
  sort?: string
}

export function readingListParams(input: ReadingQueryInput): ListParams {
  return {
    page: input.page,
    limit: input.limit,
    device_id: input.deviceId,
    quality: input.quality || undefined,
    q: input.q?.trim() || undefined,
    recorded_at_gte: input.from,
    recorded_at_lte: input.to,
    sort: input.sort ?? '-recorded_at',
    expand: 'device',
  }
}

export function sortParam(field: string | undefined, order: 'ascend' | 'descend' | null): string | undefined {
  if (!field || !order) return undefined
  return order === 'descend' ? `-${field}` : field
}
