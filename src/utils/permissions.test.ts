import { describe, expect, it } from 'vitest'
import { can } from '@/utils/permissions'

describe('permissions', () => {
  it('lets an operator update alerts and blocks a viewer', () => {
    expect(can('operator', 'alerts:update')).toBe(true)
    expect(can('viewer', 'alerts:update')).toBe(false)
    expect(can('viewer', 'commands:send')).toBe(false)
    expect(can('admin', 'sites:write')).toBe(true)
    expect(can(null, 'devices:read')).toBe(false)
  })
})
