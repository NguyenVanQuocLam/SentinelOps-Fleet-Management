# SentinelOps — Portfolio Presentation & Showcase Guide

This document summarizes key portfolio talking points, screenshots guide, and demonstration scripts for evaluating the SentinelOps Fleet Management project.

---

## 1. Project Highlights

- **Domain Complexity**: Real-world IoT Fleet Management monitoring simulated fleets across 40 sites and 500 field devices.
- **Modern React 19 Architecture**: Strict TypeScript compilation, zero `any` compromises, and feature-driven folder hierarchy.
- **Enterprise UI & UX**: Fully themed Ant Design 6 interface with SCSS tokens, dark/light theme switching, and WCAG-compliant keyboard focus.
- **Dual State Architecture**: Zero boilerplate server-state synchronization with TanStack Query v5 + lightweight Zustand client stores.
- **High Performance**: 4,900+ row virtualized log table scrolling at 60 FPS using `@tanstack/react-virtual`.
- **Realtime Integration**: Resilient WebSocket client with ping/pong keepalive, exponential backoff reconnects, and toast alert notifications.
- **Production Rigor**: Comprehensive automated test coverage (33 unit/integration tests with Vitest + RTL) and complete GitHub Actions CI automation.

---

## 2. Interactive Demo Walkthrough Script

### Scene 1: Overview Dashboard & Analytics
1. Navigate to `/dashboard`.
2. Observe 4 KPI metric cards with loading skeletons and trend indicators.
3. Switch time range between `1h`, `6h`, `24h`, and `7d` — notice dynamic chart re-querying without screen flickering.
4. Hover over the Device Status Donut Chart and Telemetry Time-Series Chart to view interactive tooltips.

### Scene 2: Sites & Devices Management
1. Go to `/sites` — search for a site code, test sorting by name.
2. Click on a site to open `/sites/:id` — inspect site metadata coordinates and associated device table.
3. Switch to `/devices` — filter by device type `gateway`, status `online`, and site.
4. Drill down to `/devices/:id` to inspect battery progress, RSSI meter, and historical readings.

### Scene 3: High-Volume Telemetry Explorer
1. Navigate to `/telemetry`.
2. Inspect the virtualized table with 4,900+ readings.
3. Scroll rapidly through thousands of records — observe that DOM node count remains constant (~15 elements) and frame rate holds at 60 FPS.
4. Filter by specific metric (e.g. `temperature_c`) and watch the Recharts sparkline update dynamically.

### Scene 4: Realtime WebSocket & Alert Incident Flow
1. Check the Live indicator in the top navbar.
2. Navigate to `/alerts`.
3. Select an open alert, review the incident details, and click "Acknowledge" (confirm popup).
4. Observe immediate optimistic UI update and TanStack Query cache invalidation.

### Scene 5: Role-Based Access Control (RBAC) Demo
1. Log out and sign in as `viewer@sentinelops.io`.
2. Observe that "Add Site", "Add Device", and "Send Command" buttons are automatically hidden.
3. Try navigating directly to `/users` (Role Matrix) — verify protected route blocks access.
4. Re-login as `admin@sentinelops.io` — access `/users` to review the visual permission matrix.
