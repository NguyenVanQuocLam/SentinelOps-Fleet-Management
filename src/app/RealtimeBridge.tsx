import { App, Button } from 'antd'
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { FLEET_WS_URL } from '@/constants/fleet'
import { applyLiveEvent } from '@/services/liveCache'
import { bindConnection, FleetConnection } from '@/services/realtime'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { useRealtimeStore } from '@/stores/realtimeStore'
import type { AlertEventData } from '@/types/fleet'
import { labelize } from '@/utils/format'
import { eventKey } from '@/utils/realtime'

function alertHref(data: AlertEventData): string {
  const id = data.id ?? data.alert_id
  if (id) return `/alerts/${id}`
  if (data.device_id) return `/alerts?device_id=${data.device_id}`
  return '/alerts'
}

export function RealtimeBridge() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { notification } = App.useApp()
  const seen = useRef(new Set<string>())
  const navigateRef = useRef(navigate)
  const notificationRef = useRef(notification)

  useEffect(() => {
    navigateRef.current = navigate
    notificationRef.current = notification
  }, [navigate, notification])

  useEffect(() => {
    const connection = new FleetConnection(`${FLEET_WS_URL}?topics=telemetry,alerts,devices`, {
      onStatus: (status, retries) => useRealtimeStore.getState().setStatus(status, retries),
      onMalformed: () => useRealtimeStore.getState().noteMalformed(),
      onEvent: (event) => {
        const key = eventKey(event)
        if (seen.current.has(key)) return
        seen.current.add(key)
        if (seen.current.size > 500) seen.current.clear()

        const state = useRealtimeStore.getState()
        state.pushEvent(event)
        if (state.paused) return

        applyLiveEvent(queryClient, event)
        if (event.topic !== 'alerts' || !usePreferencesStore.getState().notificationsEnabled) return

        const data = event.data
        notificationRef.current.warning({
          key,
          title: labelize(data.kind ?? 'alert'),
          description: data.message || data.serial || 'A fleet alert arrived.',
          actions: (
            <Button size="small" onClick={() => navigateRef.current(alertHref(data))}>
              View alert
            </Button>
          ),
        })
      },
    })
    bindConnection(connection)
    connection.connect()
    return () => {
      connection.dispose()
      bindConnection(null)
    }
  }, [queryClient])

  return null
}
