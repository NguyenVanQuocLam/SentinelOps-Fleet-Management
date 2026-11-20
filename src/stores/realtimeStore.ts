import { create } from 'zustand'
import type { LiveEvent } from '@/types/fleet'
import type { ConnectionStatus } from '@/services/realtime'

const FEED_LIMIT = 40

type RealtimeState = {
  status: ConnectionStatus
  retries: number
  lastMessageAt: string | null
  paused: boolean
  malformedCount: number
  events: LiveEvent[]
  setStatus: (status: ConnectionStatus, retries: number) => void
  pushEvent: (event: LiveEvent) => void
  noteMalformed: () => void
  setPaused: (paused: boolean) => void
}

export const useRealtimeStore = create<RealtimeState>((set) => ({
  status: 'idle',
  retries: 0,
  lastMessageAt: null,
  paused: false,
  malformedCount: 0,
  events: [],
  setStatus: (status, retries) => set({ status, retries }),
  pushEvent: (event) =>
    set((state) => ({
      lastMessageAt: event.ts,
      events: state.paused ? state.events : [event, ...state.events].slice(0, FEED_LIMIT),
    })),
  noteMalformed: () => set((state) => ({ malformedCount: state.malformedCount + 1 })),
  setPaused: (paused) => set({ paused }),
}))
