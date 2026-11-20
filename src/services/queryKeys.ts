import type { ListParams } from '@/types/api'

export const queryKeys = {
  sites: {
    all: ['sites'] as const,
    list: (params: ListParams) => ['sites', 'list', params] as const,
    detail: (id: number) => ['sites', 'detail', id] as const,
    devices: (id: number, params: ListParams) => ['sites', 'devices', id, params] as const,
  },
  devices: {
    all: ['devices'] as const,
    list: (params: ListParams) => ['devices', 'list', params] as const,
    detail: (id: number) => ['devices', 'detail', id] as const,
    picker: (q: string) => ['devices', 'picker', q] as const,
  },
  readings: {
    all: ['readings'] as const,
    list: (params: ListParams) => ['readings', 'list', params] as const,
    infinite: (params: ListParams) => ['readings', 'infinite', params] as const,
    latest: ['readings', 'latest'] as const,
  },
  alerts: {
    all: ['alerts'] as const,
    list: (params: ListParams) => ['alerts', 'list', params] as const,
    detail: (id: number) => ['alerts', 'detail', id] as const,
  },
  commands: {
    all: ['commands'] as const,
    list: (params: ListParams) => ['commands', 'list', params] as const,
  },
  dashboard: {
    summary: ['dashboard', 'summary'] as const,
  },
}
