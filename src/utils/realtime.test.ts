import { describe, expect, it } from 'vitest'
import { eventKey, parseFleetMessage } from '@/utils/realtime'

describe('realtime parser', () => {
  it('accepts control frames and a telemetry event', () => {
    expect(parseFleetMessage({ type: 'hello' }).kind).toBe('hello')
    expect(parseFleetMessage({ type: 'pong' }).kind).toBe('pong')
    const parsed = parseFleetMessage({
      type: 'event',
      topic: 'telemetry',
      ts: '2026-01-01T00:00:00.000Z',
      data: { device_id: 1, serial: 'TH-1', recorded_at: '2026-01-01T00:00:00.000Z', metrics: { temperature: 20 } },
    })
    expect(parsed.kind).toBe('event')
  })

  it('rejects a telemetry event that is missing metrics', () => {
    expect(
      parseFleetMessage({
        type: 'event',
        topic: 'telemetry',
        ts: '2026-01-01T00:00:00.000Z',
        data: { device_id: 1, serial: 'TH-1', recorded_at: '2026-01-01T00:00:00.000Z' },
      }).kind,
    ).toBe('malformed')
  })

  it('builds a stable key', () => {
    const event = parseFleetMessage({
      type: 'event',
      topic: 'devices',
      ts: '2026-01-01T00:00:00.000Z',
      data: { device_id: 2, serial: 'DS-1', status: 'online' },
    })
    if (event.kind !== 'event') throw new Error('expected event')
    expect(eventKey(event.event)).toContain('devices')
  })
})
