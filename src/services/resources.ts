import type { ListParams, Page } from '@/types/api'
import type {
  Alert,
  AlertPatch,
  Command,
  CommandWrite,
  Device,
  DeviceWrite,
  Reading,
  Site,
  SiteWrite,
} from '@/types/fleet'
import { api } from '@/services/client'
import { cleanParams } from '@/utils/listParams'

function list<T>(path: string, params: ListParams, signal?: AbortSignal) {
  return api
    .get<Page<T>>(path, { params: cleanParams(params), signal })
    .then((response) => response.data)
}

function read<T>(path: string, params: ListParams | undefined, signal?: AbortSignal) {
  return api
    .get<T>(path, { params: params ? cleanParams(params) : undefined, signal })
    .then((response) => response.data)
}

export const sitesService = {
  list: (params: ListParams, signal?: AbortSignal) => list<Site>('/sites', params, signal),
  get: (id: number, signal?: AbortSignal) => read<Site>(`/sites/${id}`, undefined, signal),
  devices: (id: number, params: ListParams, signal?: AbortSignal) =>
    list<Device>(`/sites/${id}/devices`, params, signal),
  create: (body: SiteWrite) => api.post<Site>('/sites', body).then((response) => response.data),
  update: (id: number, body: Partial<SiteWrite>) =>
    api.patch<Site>(`/sites/${id}`, body).then((response) => response.data),
  remove: (id: number) => api.delete<Site>(`/sites/${id}`).then((response) => response.data),
}

export const devicesService = {
  list: (params: ListParams, signal?: AbortSignal) => list<Device>('/devices', params, signal),
  get: (id: number, signal?: AbortSignal) =>
    read<Device>(`/devices/${id}`, { expand: 'site' }, signal),
  readings: (id: number, params: ListParams, signal?: AbortSignal) =>
    list<Reading>(`/devices/${id}/readings`, params, signal),
  alerts: (id: number, params: ListParams, signal?: AbortSignal) =>
    list<Alert>(`/devices/${id}/alerts`, params, signal),
  create: (body: DeviceWrite) =>
    api.post<Device>('/devices', body).then((response) => response.data),
  update: (id: number, body: Partial<DeviceWrite>) =>
    api.patch<Device>(`/devices/${id}`, body).then((response) => response.data),
  remove: (id: number) => api.delete<Device>(`/devices/${id}`).then((response) => response.data),
}

export const readingsService = {
  list: (params: ListParams, signal?: AbortSignal) => list<Reading>('/readings', params, signal),
}

export const alertsService = {
  list: (params: ListParams, signal?: AbortSignal) => list<Alert>('/alerts', params, signal),
  get: (id: number, signal?: AbortSignal) =>
    read<Alert>(`/alerts/${id}`, { expand: 'device,site' }, signal),
  update: (id: number, body: AlertPatch) =>
    api.patch<Alert>(`/alerts/${id}`, body).then((response) => response.data),
}

export const commandsService = {
  list: (params: ListParams, signal?: AbortSignal) => list<Command>('/commands', params, signal),
  create: (body: CommandWrite) =>
    api.post<Command>('/commands', body).then((response) => response.data),
}

export function fetchTotal(path: string, params: ListParams, signal?: AbortSignal) {
  return list<unknown>(path, { ...params, page: 1, limit: 1 }, signal).then((page) => page.meta.total)
}
