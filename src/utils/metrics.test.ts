import { describe, expect, it } from 'vitest'
import type { Reading } from '@/types/fleet'
import { chartPoints, metricSummary, numericMetricKeys } from '@/utils/metrics'

const reading = (metrics: Reading['metrics'], recorded_at = '2026-01-01T00:00:00.000Z'): Reading => ({
  id: 1,
  created_at: recorded_at,
  updated_at: recorded_at,
  device_id: 4,
  recorded_at,
  metrics,
})

describe('metric transforms', () => {
  it('keeps only finite numeric keys', () => {
    expect(
      numericMetricKeys([
        reading({ temperature: 21, door_open: true, humidity: Number.NaN }),
      ]),
    ).toEqual(['temperature'])
  })

  it('drops readings that lack the selected metric', () => {
    const points = chartPoints(
      [
        reading({ temperature: 20 }, '2026-01-01T00:02:00.000Z'),
        reading({ humidity: 40 }, '2026-01-01T00:01:00.000Z'),
      ],
      'temperature',
    )
    expect(points).toEqual([{ recordedAt: '2026-01-01T00:02:00.000Z', value: 20 }])
  })

  it('summarizes booleans and numbers', () => {
    expect(metricSummary({ door_open: false, temperature: 1 })).toContain('Door Open no')
  })
})
