import type { LiveEvent, LiveTopic } from '@/types/fleet'

const TOPICS = new Set<LiveTopic>(['telemetry', 'alerts', 'devices'])

export function eventKey(event: LiveEvent): string {
  const data = event.data
  const id = 'device_id' in data ? data.device_id : ''
  const serial = 'serial' in data ? data.serial : ''
  const status = 'status' in data ? data.status : ''
  const message = 'message' in data && data.message ? data.message : ''
  return `${event.topic}:${event.ts}:${id}:${serial}:${status}:${message}`
}

export function parseFleetMessage(
  value: unknown,
):
  | { kind: 'hello' }
  | { kind: 'pong' }
  | { kind: 'echo' }
  | { kind: 'event'; event: LiveEvent }
  | { kind: 'ignore' }
  | { kind: 'malformed' } {
  if (!value || typeof value !== 'object') return { kind: 'malformed' }
  const message = value as { type?: unknown; topic?: unknown; ts?: unknown; data?: unknown }
  if (message.type === 'hello') return { kind: 'hello' }
  if (message.type === 'pong') return { kind: 'pong' }
  if (message.type === 'echo') return { kind: 'echo' }
  if (message.type !== 'event') return { kind: 'ignore' }
  if (typeof message.topic !== 'string' || !TOPICS.has(message.topic as LiveTopic)) {
    return { kind: 'malformed' }
  }
  if (typeof message.ts !== 'string' || !message.data || typeof message.data !== 'object') {
    return { kind: 'malformed' }
  }
  const topic = message.topic as LiveTopic
  const data = message.data as LiveEvent['data']
  if (topic === 'telemetry') {
    const telemetry = data as { device_id?: unknown; serial?: unknown; recorded_at?: unknown; metrics?: unknown }
    if (typeof telemetry.device_id !== 'number' || typeof telemetry.serial !== 'string') {
      return { kind: 'malformed' }
    }
    if (typeof telemetry.recorded_at !== 'string' || !telemetry.metrics || typeof telemetry.metrics !== 'object') {
      return { kind: 'malformed' }
    }
  }
  if (topic === 'devices') {
    const device = data as { device_id?: unknown; serial?: unknown; status?: unknown }
    if (
      typeof device.device_id !== 'number' ||
      typeof device.serial !== 'string' ||
      typeof device.status !== 'string'
    ) {
      return { kind: 'malformed' }
    }
  }
  return { kind: 'event', event: { topic, ts: message.ts, data } as LiveEvent }
}
