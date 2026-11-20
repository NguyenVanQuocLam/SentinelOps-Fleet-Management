# SentinelOps — System Architecture & Technical Decisions

This document outlines the architectural patterns, state management strategies, realtime data flow, and performance design choices in SentinelOps Fleet Management.

---

## 1. Architectural Principles

1. **Feature-Driven Modularity**:
   Each business feature (dashboard, sites, devices, telemetry, alerts, commands) resides in its own isolated folder under `src/features/` with dedicated pages, sub-components, and forms.
2. **Server-State vs Client-State Separation**:
   - **Server State** (API responses, cache lifecycles, mutations, refetching) is strictly owned by **TanStack Query**.
   - **Client State** (Theme preference, collapsed sidebar, auth session token, active WebSocket status) is managed by **Zustand**.
3. **Resilient Network & Fallbacks**:
   Every data-fetching component utilizes `StateViews` (`LoadingSkeleton`, `EmptyState`, `ErrorState` with retry capability) to guarantee zero layout shifts and prevent unhandled promise crashes.
4. **Zero-Invention Policy**:
   All TypeScript types mirror the verified SondaHub Fleet API schema without inventing imaginary backend capabilities.

---

## 2. Realtime WebSocket Architecture

```
[SondaHub WebSocket Endpoint]
             │
             ▼ (ws / wss)
┌───────────────────────────────────────────────┐
│     src/services/realtime.ts (Manager)       │
│  - Singleton Connection Lifecycle             │
│  - Ping / Pong Heartbeat Check (30s interval) │
│  - Exponential Backoff Reconnection + Jitter  │
└───────────────────────┬───────────────────────┘
                        │ Broadcasts Events
                        ▼
┌───────────────────────────────────────────────┐
│    src/app/RealtimeBridge.tsx                 │
│  - Listens to 'telemetry', 'alerts', 'devices'│
└───────────┬───────────────────────┬───────────┘
            │ Updates Zustand Store │ Updates Query Cache
            ▼                       ▼
┌─────────────────────────┐  ┌─────────────────────────────────┐
│ src/stores/realtimeStore│  │ src/services/liveCache.ts       │
│ - Connection Status     │  │ - queryClient.setQueryData(...) │
│ - Last Event Timestamp  │  │ - queryClient.invalidateQueries │
└─────────────────────────┘  └─────────────────────────────────┘
```

### Reconnection Strategy
The exponential backoff helper `src/utils/backoff.ts` calculates retry intervals:
$$\text{delay} = \min(\text{maxDelay}, \text{base} \times 2^{\text{attempt}}) + \text{jitter}$$
- Base delay: `1,000 ms`
- Max delay: `30,000 ms`
- Jitter: Random variation between 0 and 500 ms to avoid thundering herd.
- Reset: Counter resets immediately upon successful WebSocket handshake.

---

## 3. Large Data & List Virtualization

With over 4,900 telemetry records, rendering complete DOM nodes would cause frame drops and memory spikes.
SentinelOps addresses this with **TanStack Virtual**:

- Component: `src/features/telemetry/TelemetryPage.tsx`
- Strategy:
  - Row height fixed at `52px`.
  - Overscan rows set to `8` for smooth continuous scrolling.
  - Absolute positioning via `translateY(${virtualRow.start}px)`.
  - Integrated with infinite query (`useInfiniteQuery`) triggered when user scrolls within 160px of list bottom.

---

## 4. Role-Based Access Control (RBAC)

The UI authorization model demonstrates enterprise security segmentation:

```typescript
export const PERMISSIONS = {
  'sites:read': ['admin', 'operator', 'viewer'],
  'sites:write': ['admin'],
  'devices:read': ['admin', 'operator', 'viewer'],
  'devices:write': ['admin'],
  'telemetry:read': ['admin', 'operator', 'viewer'],
  'alerts:read': ['admin', 'operator', 'viewer'],
  'alerts:update': ['admin', 'operator'],
  'commands:read': ['admin', 'operator', 'viewer'],
  'commands:send': ['admin', 'operator'],
  'users:read': ['admin'],
} as const
```

- Components use the pure function `can(user.role, 'devices:write')` or the hook `usePermission('devices:write')`.
- Unauthorized actions are either hidden or disabled with contextual tooltips explaining permission requirements.
- Note: This is an intentional frontend presentation guard for demo purposes; production systems require backend API gateway token validation.
