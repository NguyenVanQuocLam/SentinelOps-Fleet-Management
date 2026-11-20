export const ROLES = ['admin', 'operator', 'viewer'] as const

export type Role = (typeof ROLES)[number]

export const PERMISSIONS = {
  'sites:read': ['admin', 'operator', 'viewer'],
  'sites:write': ['admin'],
  'devices:read': ['admin', 'operator', 'viewer'],
  'devices:write': ['admin'],
  'telemetry:read': ['admin', 'operator', 'viewer'],
  'alerts:read': ['admin', 'operator', 'viewer'],
  'alerts:update': ['admin', 'operator'],
  'commands:read': ['admin', 'operator', 'viewer'],
  'commands:send': ['admin', 'operator'],
  'users:read': ['admin'],
} as const satisfies Record<string, readonly Role[]>

export type Permission = keyof typeof PERMISSIONS
