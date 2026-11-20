import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeMode = 'light' | 'dark'

export type WidgetKey = 'kpis' | 'status' | 'telemetry' | 'alerts' | 'live'

type PreferencesState = {
  theme: ThemeMode
  sidebarCollapsed: boolean
  notificationsEnabled: boolean
  widgets: Record<WidgetKey, boolean>
  setTheme: (theme: ThemeMode) => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setNotificationsEnabled: (enabled: boolean) => void
  setWidget: (key: WidgetKey, enabled: boolean) => void
}

const defaultWidgets: Record<WidgetKey, boolean> = {
  kpis: true,
  status: true,
  telemetry: true,
  alerts: true,
  live: true,
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'dark',
      sidebarCollapsed: false,
      notificationsEnabled: true,
      widgets: defaultWidgets,
      setTheme: (theme) => set({ theme }),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
      setWidget: (key, enabled) =>
        set((state) => ({ widgets: { ...state.widgets, [key]: enabled } })),
    }),
    { name: 'sentinelops-preferences' },
  ),
)
