export type SiteKind =
  | 'warehouse'
  | 'office'
  | 'plant'
  | 'store'
  | 'datacenter'
  | 'farm'
  | 'clinic'
  | 'depot'

export type SiteStatus = 'active' | 'maintenance' | 'decommissioned'

export type DeviceType =
  | 'thermostat'
  | 'power_meter'
  | 'air_quality'
  | 'water_meter'
  | 'gateway'
  | 'door_sensor'
  | 'vibration'
  | 'gps_tracker'

export type DeviceStatus = 'online' | 'offline' | 'degraded' | 'provisioning' | 'retired'

export type ReadingQuality = 'good' | 'estimated' | 'suspect'

export type AlertSeverity = 'info' | 'warning' | 'critical'

export type AlertKind =
  | 'offline'
  | 'low_battery'
  | 'threshold'
  | 'tamper'
  | 'firmware'
  | 'weak_signal'

export type AlertStatus = 'open' | 'acknowledged' | 'resolved' | 'muted'

export type CommandAction =
  | 'reboot'
  | 'set_config'
  | 'report_now'
  | 'update_firmware'
  | 'identify'

export type CommandStatus = 'queued' | 'sent' | 'acked' | 'failed' | 'expired'

export type SiteAddress = {
  line1?: string
  city?: string
  region?: string
  postal_code?: string
  country?: string
}

export type Site = {
  id: number
  created_at: string
  updated_at: string
  code: string
  name: string
  kind?: SiteKind
  address?: SiteAddress | null
  timezone?: string | null
  lat?: number | null
  lon?: number | null
  device_count?: number
  status?: SiteStatus
  devices?: Device[]
}

export type DeviceConfig = {
  report_interval_s?: number
  thresholds?: Record<string, number>
}

export type Device = {
  id: number
  created_at: string
  updated_at: string
  serial: string
  name?: string | null
  type: DeviceType
  model?: string | null
  site_id: number
  firmware?: string | null
  status?: DeviceStatus
  battery_pct?: number | null
  rssi_dbm?: number | null
  ip?: string | null
  mac?: string | null
  tags?: string[] | null
  config?: DeviceConfig | null
  installed_at?: string | null
  last_seen_at?: string | null
  site?: Site
  readings?: Reading[]
  alerts?: Alert[]
}

export type MetricValue = number | boolean

export type Reading = {
  id: number
  created_at: string
  updated_at: string
  device_id: number
  recorded_at: string
  metrics: Record<string, MetricValue>
  quality?: ReadingQuality
  device?: Device
}

export type Alert = {
  id: number
  created_at: string
  updated_at: string
  device_id: number
  site_id?: number | null
  severity: AlertSeverity
  kind: AlertKind
  message?: string | null
  status?: AlertStatus
  opened_at?: string | null
  acknowledged_at?: string | null
  resolved_at?: string | null
  acknowledged_by?: string | null
  device?: Device
  site?: Site
}

export type Command = {
  id: number
  created_at: string
  updated_at: string
  device_id: number
  action: CommandAction
  params?: Record<string, string | number | boolean> | null
  status?: CommandStatus
  issued_by?: string | null
  sent_at?: string | null
  acked_at?: string | null
  result?: Record<string, string | number | boolean> | null
  device?: Device
}

export type SiteWrite = {
  code: string
  name: string
  kind?: SiteKind
  address?: SiteAddress
  timezone?: string
  lat?: number
  lon?: number
  status?: SiteStatus
}

export type DeviceWrite = {
  serial: string
  name?: string
  type: DeviceType
  model?: string
  site_id: number
  firmware?: string
  status?: DeviceStatus
  battery_pct?: number | null
  rssi_dbm?: number
  ip?: string
  mac?: string
}

export type AlertPatch = {
  status: 'acknowledged' | 'resolved'
  acknowledged_by?: string
}

export type CommandWrite = {
  device_id: number
  action: CommandAction
  params?: Record<string, string | number | boolean>
  issued_by?: string
}

export type LiveTopic = 'telemetry' | 'alerts' | 'devices'

export type TelemetryEventData = {
  device_id: number
  serial: string
  type?: string
  site?: string
  recorded_at: string
  metrics: Record<string, MetricValue>
  quality?: ReadingQuality
}

export type DeviceStatusEventData = {
  device_id: number
  serial: string
  status: DeviceStatus
  previous?: DeviceStatus
  rssi_dbm?: number
}

export type AlertEventData = {
  id?: number
  alert_id?: number
  device_id?: number
  serial?: string
  kind?: AlertKind
  severity?: AlertSeverity
  status?: AlertStatus
  message?: string
}

export type LiveEvent =
  | { topic: 'telemetry'; ts: string; data: TelemetryEventData }
  | { topic: 'devices'; ts: string; data: DeviceStatusEventData }
  | { topic: 'alerts'; ts: string; data: AlertEventData }
