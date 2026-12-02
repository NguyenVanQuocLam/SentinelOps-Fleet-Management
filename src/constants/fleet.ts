import type {
  AlertKind,
  AlertSeverity,
  AlertStatus,
  CommandAction,
  DeviceStatus,
  DeviceType,
  ReadingQuality,
  SiteKind,
  SiteStatus,
} from '@/types/fleet'

export const SITE_KINDS: SiteKind[] = [
  'warehouse',
  'office',
  'plant',
  'store',
  'datacenter',
  'farm',
  'clinic',
  'depot',
]

export const SITE_STATUSES: SiteStatus[] = ['active', 'maintenance', 'decommissioned']

export const DEVICE_TYPES: DeviceType[] = [
  'thermostat',
  'power_meter',
  'air_quality',
  'water_meter',
  'gateway',
  'door_sensor',
  'vibration',
  'gps_tracker',
]

export const DEVICE_STATUSES: DeviceStatus[] = [
  'online',
  'degraded',
  'provisioning',
  'offline',
  'retired',
]

export const READING_QUALITIES: ReadingQuality[] = ['good', 'estimated', 'suspect']

export const ALERT_SEVERITIES: AlertSeverity[] = ['critical', 'warning', 'info']

export const ALERT_KINDS: AlertKind[] = [
  'offline',
  'low_battery',
  'threshold',
  'tamper',
  'firmware',
  'weak_signal',
]

export const ALERT_STATUSES: AlertStatus[] = ['open', 'acknowledged', 'resolved', 'muted']

export const COMMAND_ACTIONS: CommandAction[] = [
  'reboot',
  'set_config',
  'report_now',
  'update_firmware',
  'identify',
]

export const DISRUPTIVE_COMMANDS: CommandAction[] = ['reboot', 'update_firmware']

export const RANGE_OPTIONS = [
  { value: '6h', label: '6 hours', ms: 6 * 60 * 60 * 1000 },
  { value: '24h', label: '24 hours', ms: 24 * 60 * 60 * 1000 },
  { value: '7d', label: '7 days', ms: 7 * 24 * 60 * 60 * 1000 },
  { value: '30d', label: '30 days', ms: 30 * 24 * 60 * 60 * 1000 },
] as const

export type RangeKey = (typeof RANGE_OPTIONS)[number]['value']

export const API_PAGE_SIZE_MAX = 200

export const FLEET_API_BASE_URL =
  import.meta.env.VITE_FLEET_API_BASE_URL || 'https://api.sondahub.com/v1/fleet'

export const FLEET_WS_URL =
  import.meta.env.VITE_FLEET_WS_URL || 'wss://api.sondahub.com/v1/fleet/ws'
