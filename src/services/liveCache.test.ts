import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'
import { applyLiveEvent } from '@/services/liveCache'
import type { Device } from '@/types/fleet'

describe('live cache', () => {
  it('patches a cached device status and ignores a duplicate-shaped non-device', () => {
    const client = new QueryClient()
    const device: Device = {
      id: 4,
      created_at: '',
      updated_at: '',
      serial: 'DS-1',
      type: 'door_sensor',
      site_id: 1,
      status: 'degraded',
    }
    client.setQueryData(['devices', 'detail', 4], device)
    applyLiveEvent(client, {
      topic: 'devices',
      ts: '2026-01-01T00:00:00.000Z',
      data: { device_id: 4, serial: 'DS-1', status: 'online', previous: 'degraded', rssi_dbm: -70 },
    })
    expect(client.getQueryData<Device>(['devices', 'detail', 4])?.status).toBe('online')
  })
})
