import { describe, expect, it } from 'vitest'
import { alertStatusPatch, commandPayload, validateCommand } from '@/utils/commands'

describe('commands', () => {
  it('requires a device and an action', () => {
    expect(validateCommand({})).toMatchObject({ deviceId: expect.any(String), action: expect.any(String) })
  })

  it('checks command-specific params', () => {
    expect(validateCommand({ deviceId: 1, action: 'set_config', reportInterval: 0 }).reportInterval).toBeTruthy()
    expect(validateCommand({ deviceId: 1, action: 'update_firmware' }).firmwareVersion).toBeTruthy()
    expect(validateCommand({ deviceId: 1, action: 'reboot' })).toEqual({})
  })

  it('builds the documented write body', () => {
    expect(
      commandPayload({ deviceId: 3, action: 'set_config', reportInterval: 30 }, 'admin@sentinelops.local'),
    ).toEqual({
      device_id: 3,
      action: 'set_config',
      params: { report_interval_s: 30 },
      issued_by: 'admin@sentinelops.local',
    })
    expect(alertStatusPatch('acknowledged', 'Avery').acknowledged_by).toBe('Avery')
    expect(alertStatusPatch('resolved', 'Avery')).toEqual({ status: 'resolved' })
  })
})
