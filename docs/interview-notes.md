# SentinelOps — Senior Frontend Interview Notes & FAQ

These notes provide articulate, deep-dive answers to common technical questions about SentinelOps in frontend developer interviews.

---

### Q1: Why did you choose TanStack Query over Redux Toolkit for server state?

**Answer:**
> "In an IoT dashboard like SentinelOps, 90% of the application state is server state (devices, readings, alerts, commands) rather than pure client UI state. Redux requires substantial boilerplate for thunks, loading flags, error handling, and manual cache invalidation.
>
> TanStack Query is purpose-built for server state: it provides declarative caching, stale-while-revalidate semantics, automated retries, request deduplication, and built-in pagination/infinite query primitives out of the box. By pairing TanStack Query for server state with Zustand for local UI preferences (theme, sidebar collapse, auth session), we achieved a much simpler, robust, and boilerplate-free architecture."

---

### Q2: How did you synchronize realtime WebSocket events with the TanStack Query cache?

**Answer:**
> "Instead of storing realtime events in an isolated separate store, we built a dedicated `RealtimeBridge` in `src/app/RealtimeBridge.tsx` connected to our `liveCache` service.
>
> When the WebSocket receives a `telemetry` or `devices` event, we use `queryClient.setQueryData()` to surgically update existing cached queries without triggering full network re-fetches. When critical events like `alerts` arrive, we prepend the new alert to the alerts list cache and trigger an Ant Design notification. This ensures REST data and realtime streams remain completely consistent across all dashboard views without cache tearing."

---

### Q3: How did you handle 4,900+ telemetry records without degrading UI performance?

**Answer:**
> "Rendering 4,900 DOM nodes simultaneously causes severe layout thrashing, high memory usage, and drops the scroll frame rate below 15 FPS.
>
> In `src/features/telemetry/TelemetryPage.tsx`, we integrated `@tanstack/react-virtual`. By setting a fixed row height (`52px`) and an overscan window of `8` items, only 12 to 18 rows are mounted in the DOM at any instant. As the user scrolls, rows are repositioned via absolute CSS transforms (`translateY`), maintaining a rock-solid 60 FPS scrolling experience with negligible memory consumption. Additionally, we debounced all search inputs by 300ms and memoized data transformations with `useMemo`."

---

### Q4: How is your WebSocket reconnection designed to prevent server thundering herds?

**Answer:**
> "Our WebSocket connection manager in `src/services/realtime.ts` implements exponential backoff with full jitter in `src/utils/backoff.ts`.
>
> If a connection drops, the retry interval doubles with each failed attempt up to a maximum cap of 30 seconds:
> $$\text{delay} = \min(30000, 1000 \times 2^{\text{attempt}}) + \text{random}(0, 500)$$
> The random jitter prevents thousands of IoT dashboard clients from hitting the server simultaneously when connectivity is restored. Furthermore, we maintain a 30-second ping/pong heartbeat to detect dead connections before the browser's default TCP timeout."

---

### Q5: How do you approach testing in this codebase?

**Answer:**
> "We followed the Testing Trophy philosophy:
> 1. **Unit tests** (Vitest) cover pure business logic: data formatters, metric point calculations, exponential backoff math, and permission checks (`can(role, permission)`).
> 2. **Component tests** (React Testing Library) verify UI states in isolation: MetricCard and DataTable rendering data, loading skeletons, and error retry states.
> 3. **Integration tests** verify full user workflows: form validation and submission guards on Commands, protected route redirection for unauthenticated visitors, and permission gating for Viewer roles.
>
> All 33 tests run in ~12 seconds and are enforced in our GitHub Actions CI pipeline on every push."
