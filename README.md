# SentinelOps — IoT Fleet Management Dashboard

[![CI](https://github.com/example/sentinelops-fleet-management/actions/workflows/ci.yml/badge.svg)](https://github.com/example/sentinelops-fleet-management/actions)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646cff.svg)](https://vitejs.dev/)
[![Ant Design](https://img.shields.io/badge/Ant%20Design-6.x-0170fe.svg)](https://ant.design/)

> A responsive, enterprise-grade IoT Fleet Management dashboard built with **React 19**, **TypeScript**, **Vite**, **Ant Design**, **TanStack Query**, and **Zustand**. Demonstrates production-level frontend engineering practices including server-state caching, WebSocket realtime event bridging, list virtualization, responsive data visualization, and role-based access control (RBAC).

---

## 🚀 Key Features

- 📊 **Fleet Overview Dashboard**: Real-time KPI summary cards, device status distribution donut chart, telemetry time-series charts, and recent alert summaries with flexible time range filtering.
- 🏢 **Sites Management**: Hierarchical site explorer with search, status filtering, coordinate mapping, and full CRUD operations with validation.
- 📡 **Devices Management**: Searchable and sortable device table with battery health indicators, signal strength (RSSI), firmware tracking, and drill-down detail views.
- 📈 **Telemetry Explorer & Virtualization**: Capable of smoothly scrolling 4,900+ telemetry readings at 60 FPS using `@tanstack/react-virtual`, combined with dynamic multi-metric charts (Recharts).
- ⚡ **Realtime Event Streaming**: Resilient WebSocket connection manager featuring exponential backoff, jittered reconnects, heartbeat health checks, and live TanStack Query cache synchronization.
- 🚨 **Alerts & Incident Response**: Multi-severity alert monitoring (`critical`, `high`, `medium`, `low`), realtime toast notifications, and role-gated "Acknowledge" & "Resolve" workflows.
- 🕹️ **Device Command Center**: Typed command dispatching (`reboot`, `ping`, `set_config`, `update_firmware`) with parameter validation and execution history tracking.
- 🔐 **Demo Authentication & RBAC**: One-click demo accounts (`Admin`, `Operator`, `Viewer`) with client-side permission enforcement (`usePermission` / `can()`) and protected route guards.
- 🌓 **Theme & UX Polish**: Instant Light/Dark mode toggling, persistent user preferences in `localStorage`, accessible keyboard navigation, and responsive layouts across mobile, tablet, and desktop.

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | React 19 + TypeScript | Typed component model and application logic |
| **Build Tool** | Vite 8 | Fast HMR dev server and optimized production bundling |
| **Routing** | React Router v7 | Nested route layout, route guards, and code-splitting |
| **UI System** | Ant Design 6 + Ant Icons | Professional enterprise UI components and token theming |
| **Styling** | SCSS | BEM tokens, responsive breakpoints, and custom layout styling |
| **Server State** | TanStack Query v5 | Data fetching, background caching, mutations, and cache invalidation |
| **Client State** | Zustand v5 | Lightweight store for UI preferences, auth demo, and live status |
| **Charts** | Recharts v3 | Responsive telemetry time-series and status distribution charts |
| **Virtualization** | TanStack Virtual v3 | High-performance virtualized rendering for 4,900+ table records |
| **Testing** | Vitest + RTL + JSDOM | Unit tests, component tests, and integrated user-flow tests |
| **Code Quality** | ESLint v9 + Prettier | Flat-config linting and automated formatting |
| **CI/CD** | GitHub Actions | Automated lint, typecheck, unit test, and build pipeline |

---

## 🏁 Quick Start

### Prerequisites
- Node.js `^20.19.0` or `>=22.12.0` (required by Vite 8)
- npm >= 10

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/sentinelops-fleet-management.git
cd sentinelops-fleet-management

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Start development server
npm run dev
```

### Available Scripts
- `npm run dev` — Launch Vite local development server.
- `npm run build` — Run TypeScript type-checking and build production bundle into `dist/`.
- `npm run preview` — Preview production build locally.
- `npm run typecheck` — Run TypeScript compiler verification without emitting files.
- `npm run lint` — Check code style with ESLint.
- `npm run format` — Automatically format codebase with Prettier.
- `npm test` — Run all 33 unit and component tests via Vitest.

---

## 🌐 Deploy to GitHub Pages

The repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml`.

1. Push the repository to GitHub with `main` as the default branch.
2. Open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. Push to `main` (or run the **Deploy GitHub Pages** workflow manually).

The workflow runs lint, typecheck, tests, and the production build. It sets the Vite base path automatically:

- Project site (`https://<user>.github.io/<repo>/`): base is `/<repo>/`.
- User site (`https://<user>.github.io/`): base is `/`.
- Custom domain: set `BASE_PATH=/` manually in the build step.

The build is copied to `dist/404.html` so client-side routes work on refresh and direct links.

Optional API overrides can be configured under **Settings → Secrets and variables → Actions → Variables**:

| Variable                  | Default                              |
| ------------------------- | ------------------------------------ |
| `VITE_FLEET_API_BASE_URL` | `https://api.sondahub.com/v1/fleet`  |
| `VITE_FLEET_WS_URL`       | `wss://api.sondahub.com/v1/fleet/ws` |

---

## 🔑 Demo Credentials

SentinelOps includes quick-fill demo accounts to evaluate different permission tiers:

| Role | Email | Password | Allowed Capabilities |
|---|---|---|---|
| **Admin** | `admin@sentinelops.io` | `admin123` | Full access: Sites/Devices CRUD, Send Commands, Resolve Alerts, View Role Matrix |
| **Operator** | `operator@sentinelops.io` | `operator123` | Operational access: View all data, Send Commands, Acknowledge/Resolve Alerts |
| **Viewer** | `viewer@sentinelops.io` | `viewer123` | Read-only access: View dashboard, telemetry, devices; destructive actions hidden |

---

## 🏛️ Architecture Overview

SentinelOps follows Feature-Driven Development (FDD) with strict separation between server state and client state:

```
src/
├── app/          # Layout Shell, Routes, Auth Guards, Realtime Bridge
├── components/   # Shared typed UI primitives (MetricCard, DataTable, StateViews)
├── features/     # Self-contained modules (dashboard, sites, devices, telemetry, alerts, commands, auth, settings)
├── hooks/        # Custom reusable hooks (useFleet, usePaging, usePermission, useTimeRange)
├── services/     # Axios client, QueryClient, WebSocket connection manager, cache invalidation
├── stores/       # Zustand UI state (auth, preferences, realtime)
├── styles/       # Design tokens & global responsive SCSS
├── types/        # TypeScript models for REST API & Realtime envelopes
└── utils/        # Pure business functions (metrics, backoff, formatting, permissions)
```

For complete architectural decisions, see [Architecture Documentation](file:///d:/project/SentinelOps%20Fleet%20Management/docs/architecture.md).  
For technical interview talking points, see [Interview Notes](file:///d:/project/SentinelOps%20Fleet%20Management/docs/interview-notes.md).

---

## 📄 License

This project is licensed under the MIT License.
