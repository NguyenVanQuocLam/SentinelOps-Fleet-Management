import type { QueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/services/queryKeys'
import type { Page } from '@/types/api'
import type { Device, LiveEvent } from '@/types/fleet'

function isDevice(value: unknown): value is Device {
  return Boolean(
    value &&
      typeof value === 'object' &&
      'id' in value &&
      'serial' in value &&
      'type' in value &&
      'site_id' in value,
  )
}

function isDevicePage(value: unknown): value is Page<Device> {
  if (!value || typeof value !== 'object' || !('data' in value)) return false
  const data = (value as Page<Device>).data
  return Array.isArray(data) && (data.length === 0 || isDevice(data[0]))
}

export function applyLiveEvent(queryClient: QueryClient, event: LiveEvent): void {
  if (event.topic === 'devices') {
    const { device_id, status, rssi_dbm } = event.data
    queryClient.setQueriesData({ queryKey: queryKeys.devices.all }, (current) => {
      if (isDevicePage(current)) {
        return {
          ...current,
          data: current.data.map((device) =>
            device.id === device_id
              ? { ...device, status, rssi_dbm: rssi_dbm ?? device.rssi_dbm }
              : device,
          ),
        }
      }
      if (isDevice(current) && current.id === device_id) {
        return { ...current, status, rssi_dbm: rssi_dbm ?? current.rssi_dbm }
      }
      return current
    })
    return
  }

  if (event.topic === 'alerts') {
    void queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all })
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.summary })
  }
}
