import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ALERT_SEVERITIES, ALERT_STATUSES, DEVICE_STATUSES } from '@/constants/fleet'
import { alertsService, commandsService, devicesService, fetchTotal, readingsService, sitesService } from '@/services/resources'
import { queryKeys } from '@/services/queryKeys'
import type { ListParams } from '@/types/api'
import type { AlertPatch, CommandWrite, DeviceWrite, SiteWrite } from '@/types/fleet'

export function useSites(params: ListParams) {
  return useQuery({
    queryKey: queryKeys.sites.list(params),
    queryFn: ({ signal }) => sitesService.list(params, signal),
  })
}

export function useSite(id: number | null) {
  return useQuery({
    queryKey: queryKeys.sites.detail(id ?? 0),
    queryFn: ({ signal }) => sitesService.get(id as number, signal),
    enabled: id !== null,
  })
}

export function useSiteDevices(id: number | null, params: ListParams) {
  return useQuery({
    queryKey: queryKeys.sites.devices(id ?? 0, params),
    queryFn: ({ signal }) => sitesService.devices(id as number, params, signal),
    enabled: id !== null,
  })
}

export function useCreateSite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: SiteWrite) => sitesService.create(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sites.all }),
  })
}

export function useUpdateSite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: Partial<SiteWrite> }) =>
      sitesService.update(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sites.all }),
  })
}

export function useDeleteSite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => sitesService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sites.all }),
  })
}

export function useDevices(params: ListParams) {
  return useQuery({
    queryKey: queryKeys.devices.list(params),
    queryFn: ({ signal }) => devicesService.list(params, signal),
  })
}

export function useDevice(id: number | null) {
  return useQuery({
    queryKey: queryKeys.devices.detail(id ?? 0),
    queryFn: ({ signal }) => devicesService.get(id as number, signal),
    enabled: id !== null,
  })
}

export function useDeviceReadings(id: number | null, params: ListParams) {
  return useQuery({
    queryKey: ['devices', 'readings', id, params],
    queryFn: ({ signal }) => devicesService.readings(id as number, params, signal),
    enabled: id !== null,
  })
}

export function useDeviceAlerts(id: number | null, params: ListParams) {
  return useQuery({
    queryKey: ['devices', 'alerts', id, params],
    queryFn: ({ signal }) => devicesService.alerts(id as number, params, signal),
    enabled: id !== null,
  })
}

export function useDevicePicker(q: string) {
  return useQuery({
    queryKey: queryKeys.devices.picker(q),
    queryFn: ({ signal }) =>
      devicesService.list({ q: q || undefined, limit: 20, sort: 'serial', fields: 'id,serial,name,status,type' }, signal),
  })
}

export function useCreateDevice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: DeviceWrite) => devicesService.create(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.devices.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.sites.all })
    },
  })
}

export function useUpdateDevice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: Partial<DeviceWrite> }) =>
      devicesService.update(id, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.devices.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.devices.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: queryKeys.sites.all })
    },
  })
}

export function useDeleteDevice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => devicesService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.devices.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.sites.all })
    },
  })
}

export function useReadings(params: ListParams, enabled = true) {
  return useQuery({
    queryKey: queryKeys.readings.list(params),
    queryFn: ({ signal }) => readingsService.list(params, signal),
    enabled,
  })
}

export function useInfiniteReadings(params: ListParams) {
  return useInfiniteQuery({
    queryKey: queryKeys.readings.infinite(params),
    initialPageParam: 1,
    queryFn: ({ signal, pageParam }) => readingsService.list({ ...params, page: pageParam }, signal),
    getNextPageParam: (last) => (last.meta.page < last.meta.pages ? last.meta.page + 1 : undefined),
  })
}

export function useLatestReading() {
  return useQuery({
    queryKey: queryKeys.readings.latest,
    queryFn: ({ signal }) => readingsService.list({ limit: 1, sort: '-recorded_at' }, signal),
  })
}

export function useAlerts(params: ListParams) {
  return useQuery({
    queryKey: queryKeys.alerts.list(params),
    queryFn: ({ signal }) => alertsService.list(params, signal),
  })
}

export function useAlert(id: number | null) {
  return useQuery({
    queryKey: queryKeys.alerts.detail(id ?? 0),
    queryFn: ({ signal }) => alertsService.get(id as number, signal),
    enabled: id !== null,
  })
}

export function useUpdateAlert() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: AlertPatch }) => alertsService.update(id, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.alerts.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.summary })
    },
  })
}

export function useCommands(params: ListParams, enabled = true) {
  return useQuery({
    queryKey: queryKeys.commands.list(params),
    queryFn: ({ signal }) => commandsService.list(params, signal),
    enabled,
  })
}

export function useCreateCommand() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CommandWrite) => commandsService.create(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.commands.all }),
  })
}

export type FleetSummary = {
  sites: number
  devices: number
  deviceStatus: Record<(typeof DEVICE_STATUSES)[number], number>
  alertSeverity: Record<(typeof ALERT_SEVERITIES)[number], number>
  alertStatus: Record<(typeof ALERT_STATUSES)[number], number>
}

export function useFleetSummary() {
  return useQuery({
    queryKey: queryKeys.dashboard.summary,
    queryFn: async ({ signal }) => {
      const [sites, devices, ...rest] = await Promise.all([
        fetchTotal('/sites', {}, signal),
        fetchTotal('/devices', {}, signal),
        ...DEVICE_STATUSES.map((status) => fetchTotal('/devices', { status }, signal)),
        ...ALERT_SEVERITIES.map((severity) => fetchTotal('/alerts', { severity }, signal)),
        ...ALERT_STATUSES.map((status) => fetchTotal('/alerts', { status }, signal)),
      ])
      const deviceStatus = Object.fromEntries(
        DEVICE_STATUSES.map((status, index) => [status, rest[index]]),
      ) as FleetSummary['deviceStatus']
      const severityOffset = DEVICE_STATUSES.length
      const alertSeverity = Object.fromEntries(
        ALERT_SEVERITIES.map((severity, index) => [severity, rest[severityOffset + index]]),
      ) as FleetSummary['alertSeverity']
      const statusOffset = severityOffset + ALERT_SEVERITIES.length
      const alertStatus = Object.fromEntries(
        ALERT_STATUSES.map((status, index) => [status, rest[statusOffset + index]]),
      ) as FleetSummary['alertStatus']
      return { sites, devices, deviceStatus, alertSeverity, alertStatus }
    },
  })
}
