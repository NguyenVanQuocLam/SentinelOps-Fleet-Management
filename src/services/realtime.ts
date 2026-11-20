import { nextDelay, RETRY_LIMIT } from '@/utils/backoff'
import { parseFleetMessage } from '@/utils/realtime'
import type { LiveEvent } from '@/types/fleet'

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error'

type Handlers = {
  onStatus: (status: ConnectionStatus, retries: number) => void
  onEvent: (event: LiveEvent) => void
  onMalformed: () => void
}

const PING_MS = 20_000
const PONG_MS = 10_000
const STALE_MS = 45_000

let activeConnection: FleetConnection | null = null

export function bindConnection(connection: FleetConnection | null): void {
  activeConnection = connection
}

export function reconnectActive(): void {
  activeConnection?.reconnect()
}

export class FleetConnection {
  private socket: WebSocket | null = null
  private disposed = false
  private retries = 0
  private reconnectNow = false
  private reconnectTimer: number | null = null
  private pingTimer: number | null = null
  private pongTimer: number | null = null
  private staleTimer: number | null = null

  constructor(
    private readonly url: string,
    private readonly handlers: Handlers,
  ) {}

  connect(): void {
    if (this.disposed) return
    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return
    }
    this.handlers.onStatus('connecting', this.retries)
    const socket = new WebSocket(this.url)
    this.socket = socket
    socket.onopen = () => {
      if (this.socket !== socket) return
      this.retries = 0
      this.handlers.onStatus('connected', 0)
      this.startHeartbeat()
    }
    socket.onmessage = (event) => {
      if (this.socket !== socket) return
      this.noteTraffic()
      this.readMessage(event.data)
    }
    socket.onclose = () => {
      if (this.socket !== socket) return
      this.socket = null
      this.stopHeartbeat()
      if (this.reconnectNow) {
        this.reconnectNow = false
        this.connect()
        return
      }
      this.scheduleReconnect()
    }
  }

  reconnect(): void {
    this.retries = 0
    this.disposed = false
    this.clearReconnect()
    if (this.socket && this.socket.readyState !== WebSocket.CLOSED) {
      this.reconnectNow = true
      this.socket.close()
      return
    }
    this.connect()
  }

  dispose(): void {
    this.disposed = true
    this.reconnectNow = false
    this.clearReconnect()
    this.stopHeartbeat()
    const socket = this.socket
    this.socket = null
    socket?.close()
  }

  private readMessage(raw: unknown): void {
    if (typeof raw !== 'string') {
      this.handlers.onMalformed()
      return
    }
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      this.handlers.onMalformed()
      return
    }
    const result = parseFleetMessage(parsed)
    if (result.kind === 'malformed') this.handlers.onMalformed()
    if (result.kind === 'event') this.handlers.onEvent(result.event)
  }

  private scheduleReconnect(): void {
    if (this.disposed) return
    if (this.retries >= RETRY_LIMIT) {
      this.handlers.onStatus('error', this.retries)
      return
    }
    const delay = nextDelay(this.retries)
    this.handlers.onStatus('disconnected', this.retries)
    this.retries += 1
    this.clearReconnect()
    this.reconnectTimer = window.setTimeout(() => this.connect(), delay)
  }

  private startHeartbeat(): void {
    this.stopHeartbeat()
    this.noteTraffic()
    this.pingTimer = window.setInterval(() => {
      if (this.socket?.readyState !== WebSocket.OPEN) return
      this.socket.send(JSON.stringify({ type: 'ping' }))
      if (this.pongTimer) window.clearTimeout(this.pongTimer)
      this.pongTimer = window.setTimeout(() => {
        this.socket?.close()
      }, PONG_MS)
    }, PING_MS)
  }

  private noteTraffic(): void {
    if (this.pongTimer) {
      window.clearTimeout(this.pongTimer)
      this.pongTimer = null
    }
    if (this.staleTimer) window.clearTimeout(this.staleTimer)
    this.staleTimer = window.setTimeout(() => {
      this.socket?.close()
    }, STALE_MS)
  }

  private stopHeartbeat(): void {
    if (this.pingTimer) window.clearInterval(this.pingTimer)
    if (this.pongTimer) window.clearTimeout(this.pongTimer)
    if (this.staleTimer) window.clearTimeout(this.staleTimer)
    this.pingTimer = null
    this.pongTimer = null
    this.staleTimer = null
  }

  private clearReconnect(): void {
    if (this.reconnectTimer) window.clearTimeout(this.reconnectTimer)
    this.reconnectTimer = null
  }
}
