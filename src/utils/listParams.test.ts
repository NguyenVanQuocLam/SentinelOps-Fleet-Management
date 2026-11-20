import { describe, expect, it } from 'vitest'
import { cleanParams, deviceListParams, readingListParams, sortParam, uniqueById } from '@/utils/listParams'

describe('list params', () => {
  it('drops empty filters', () => {
    expect(cleanParams({ q: '', status: 'online', page: 1 })).toEqual({ status: 'online', page: 1 })
  })

  it('maps device filters onto documented query fields', () => {
    expect(
      deviceListParams({ page: 2, limit: 20, q: ' th ', type: 'gateway', status: '', siteId: 4, sort: '-serial' }),
    ).toMatchObject({ q: 'th', type: 'gateway', site_id: 4, sort: '-serial', expand: 'site' })
  })

  it('maps a time window onto recorded_at bounds', () => {
    expect(
      readingListParams({ limit: 50, from: '2026-01-01T00:00:00.000Z', to: '2026-01-02T00:00:00.000Z' }),
    ).toMatchObject({
      recorded_at_gte: '2026-01-01T00:00:00.000Z',
      recorded_at_lte: '2026-01-02T00:00:00.000Z',
      sort: '-recorded_at',
    })
  })

  it('builds a descending sort and de-duplicates rows', () => {
    expect(sortParam('serial', 'descend')).toBe('-serial')
    expect(sortParam('serial', null)).toBeUndefined()
    expect(uniqueById([{ id: 1 }, { id: 1 }, { id: 2 }])).toEqual([{ id: 1 }, { id: 2 }])
  })
})
