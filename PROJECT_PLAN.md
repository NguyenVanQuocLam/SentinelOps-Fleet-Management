# SentinelOps Fleet Management — Project Plan

> **Project type:** Frontend Portfolio  
> **Goal:** Build a responsive IoT Fleet Management dashboard that demonstrates the frontend skills listed in the Frontend Developer (ReactJS) JD.  
> **Primary data source:** SondaHub Fleet API only.  
> **Stack:** React, TypeScript, Vite, Ant Design, SCSS, Axios, TanStack Query, Zustand, Recharts, TanStack Virtual, Vitest, React Testing Library, GitHub Actions.

---

## 1. Project Overview

SentinelOps is a frontend dashboard for managing and monitoring a simulated IoT fleet. Users can view sites and devices, inspect telemetry, track alerts, and send device commands.

### Goals

- [x] Build a polished responsive application with React and TypeScript.
- [x] Integrate one external API source: SondaHub Fleet API.
- [x] Practice REST API integration, data caching, error handling, and mutations.
- [x] Build charts and dashboards using telemetry data.
- [x] Implement realtime updates using Fleet API WebSocket or SSE.
- [x] Handle large data sets using pagination, filtering, and virtualization.
- [x] Demonstrate reusable components, custom hooks, and clear architecture.
- [x] Add test coverage for critical logic and UI.
- [x] Configure CI checks and deploy a public demo.
- [x] Document project decisions and provide a portfolio-ready README.

### Out of Scope / Constraints

- [x] Do not integrate additional external APIs (e.g. weather, products, posts).
- [x] Do not claim simulated Fleet data represents real physical devices.
- [x] Do not treat frontend-only authentication or RBAC as production security.
- [x] Verify endpoint paths, query parameters, response shapes, and write behavior against the official Fleet API docs/OpenAPI before implementing.
- [x] Use local mock data only when a feature cannot reasonably be supported by the Fleet API; clearly label it as simulated.

---

## 2. Tech Stack

| Area | Technology | Purpose |
|---|---|---|
| Framework | React | UI and component model |
| Language | TypeScript | Typed application code and API models |
| Build | Vite | Development server and production build |
| Routing | React Router | Page routes and navigation |
| UI | Ant Design | Components, forms, tables, feedback |
| Styling | SCSS | Theme and custom layout styling |
| HTTP | Axios | REST client |
| Server state | TanStack Query | Fetching, caching, mutations, synchronization |
| Client state | Zustand | UI state and user preferences |
| Charts | Recharts | Telemetry and analytics charts |
| Virtualization | TanStack Virtual | Large lists |
| Testing | Vitest + React Testing Library | Unit and component tests |
| Code quality | ESLint + Prettier | Linting and formatting |
| CI | GitHub Actions | Automated quality/build checks |

---

## 3. Feature Modules

- [x] **Overview Dashboard** — fleet KPI cards, device/alert summaries, charts.
- [x] **Sites** — list, search, filter, site details, supported CRUD.
- [x] **Devices** — list, filter, sort, pagination, device details.
- [x] **Telemetry** — readings/history, charts, date/range filtering.
- [x] **Realtime Monitoring** — live events, connection state, reconnect behavior.
- [x] **Alerts** — list/detail, filters, supported status actions.
- [x] **Commands** — command form, submission, command history/status.
- [x] **Authentication Demo** — mock sign-in/sign-out and protected routes.
- [x] **RBAC Demo** — Admin/Operator/Viewer UI permission checks.
- [x] **Settings** — theme and dashboard preferences.
- [x] **Large Data Explorer** — search, pagination/infinite scroll, virtualized rendering.

---

## 4. Roadmap & Task Checklist

## Phase 0 — Planning & API Verification

### Tasks
- [x] **P0-01: Review Fleet API documentation**
  - Requirement: Read official documentation and OpenAPI specification.
  - Acceptance criteria:
    - [x] List the resources available (Sites, Devices, Readings, Alerts, Commands).
    - [x] Record endpoint paths, methods, parameters, response schemas, and error format.
    - [x] Identify supported pagination/filter/sort options.
    - [x] Identify realtime protocols and event payloads.
    - [x] Identify session/persistence behavior and API limitations.
- [x] **P0-02: Create API reference notes**
  - Requirement: Maintain a project-specific API notes file.
  - Acceptance criteria:
    - [x] Create `docs/fleet-api-notes.md`.
    - [x] Document only verified endpoints and payloads.
    - [x] Note any API behavior that needs testing.
- [x] **P0-03: Define MVP and project milestones**
  - Requirement: Establish a reasonable implementation sequence.
  - Acceptance criteria:
    - [x] MVP includes layout, API integration, overview, devices, telemetry, alerts.
    - [x] Realtime and commands are scheduled after REST integration.
    - [x] Testing, optimization, CI, and deployment have dedicated phases.

## Phase 1 — Project Setup & Foundation

### Tasks
- [x] **P1-01: Initialize React + TypeScript + Vite**
  - Requirement: Create a working development project.
  - Acceptance criteria:
    - [x] Create Vite React TypeScript project.
    - [x] Confirm `npm run dev` works.
    - [x] Confirm `npm run build` works.
    - [x] Commit initial setup.
- [x] **P1-02: Install and configure dependencies**
  - Requirement: Install project libraries and scripts.
  - Acceptance criteria:
    - [x] Install React Router.
    - [x] Install Ant Design and icons.
    - [x] Install SCSS support.
    - [x] Install Axios.
    - [x] Install TanStack Query.
    - [x] Install Zustand.
    - [x] Install Recharts.
    - [x] Install TanStack Virtual.
    - [x] Install Vitest and React Testing Library.
    - [x] Install/configure ESLint and Prettier.
    - [x] Add scripts for dev, build, lint, format, and test.
- [x] **P1-03: Set up folder architecture**
  - Requirement: Organize code by app, shared components, and feature modules.
  - Acceptance criteria:
    - [x] Create `app/`, `components/`, `features/`, `services/`, `stores/`, `hooks/`, `types/`, `utils/`, `constants/`, `styles/`.
    - [x] Create feature folders for dashboard, sites, devices, telemetry, alerts, commands, auth, and users.
    - [x] Avoid placing unrelated feature logic in one file.
- [x] **P1-04: Configure global styles and theme tokens**
  - Requirement: Establish consistent styling primitives.
  - Acceptance criteria:
    - [x] Define colors, typography, spacing, radius, shadows, breakpoints.
    - [x] Configure global reset/base styles.
    - [x] Configure Ant Design theme.
    - [x] Verify styles are responsive-ready.
- [x] **P1-05: Configure application providers**
  - Requirement: Centralize application-level providers.
  - Acceptance criteria:
    - [x] Add Router provider.
    - [x] Add TanStack Query provider.
    - [x] Add theme provider/configuration if used.
    - [x] Verify provider composition and app startup.
- [x] **P1-06: Establish Git workflow**
  - Requirement: Use a consistent branch and commit convention.
  - Acceptance criteria:
    - [x] Create `main` and `develop` branches.
    - [x] Document feature/fix/refactor branch naming.
    - [x] Use meaningful commit messages.
    - [x] Add `.gitignore`.
    - [x] Create first setup commit.

## Phase 2 — Design System & App Shell

### Tasks
- [x] **P2-01: Build responsive app shell**
  - Requirement: Create shared application layout.
  - Acceptance criteria:
    - [x] Sidebar navigation.
    - [x] Header/topbar.
    - [x] Main content area.
    - [x] Breadcrumbs/page title pattern.
    - [x] Sidebar collapse behavior.
    - [x] Responsive layout for desktop, tablet, and mobile.
- [x] **P2-02: Define route map**
  - Requirement: Create app routes and page placeholders.
  - Acceptance criteria:
    - [x] `/` or `/dashboard` — Overview.
    - [x] `/sites` and `/sites/:id`.
    - [x] `/devices` and `/devices/:id`.
    - [x] `/telemetry`.
    - [x] `/alerts` and `/alerts/:id` if detail route is supported.
    - [x] `/commands`.
    - [x] `/settings`.
    - [x] Unknown routes show Not Found page.
- [x] **P2-03: Build reusable UI components**
  - Requirement: Create reusable and typed components.
  - Acceptance criteria:
    - [x] Metric card.
    - [x] Status badge.
    - [x] Page header.
    - [x] Search/filter toolbar.
    - [x] Table wrapper.
    - [x] Chart wrapper.
    - [x] Loading skeleton.
    - [x] Empty state.
    - [x] Error state.
    - [x] Confirmation dialog.
    - [x] Drawer/modal patterns.
- [x] **P2-04: Responsive navigation and interaction**
  - Requirement: Support keyboard and smaller viewport usage.
  - Acceptance criteria:
    - [x] Mobile navigation works.
    - [x] Focus states are visible.
    - [x] Interactive controls have labels.
    - [x] No horizontal overflow at supported widths.

## Phase 3 — API Layer & Data Fetching

### Tasks
- [x] **P3-01: Verify and define TypeScript API types**
  - Requirement: Types match verified API schemas.
  - Acceptance criteria:
    - [x] Define Site types.
    - [x] Define Device types.
    - [x] Define Reading/Telemetry types.
    - [x] Define Alert types.
    - [x] Define Command types.
    - [x] Include optional fields and enums as documented.
    - [x] Do not invent response fields.
- [x] **P3-02: Create Axios API client**
  - Requirement: Centralize HTTP behavior.
  - Acceptance criteria:
    - [x] Configure verified base URL.
    - [x] Configure request/response handling.
    - [x] Normalize errors without losing useful server details.
    - [x] Support cancellation where appropriate.
    - [x] Keep endpoint definitions in a central or feature service layer.
- [x] **P3-03: Implement API services**
  - Requirement: Encapsulate REST calls by resource.
  - Acceptance criteria:
    - [x] Sites service.
    - [x] Devices service.
    - [x] Readings service.
    - [x] Alerts service.
    - [x] Commands service.
    - [x] Verify each service against API docs and sample responses.
- [x] **P3-04: Configure TanStack Query**
  - Requirement: Standardize queries and mutations.
  - Acceptance criteria:
    - [x] Configure QueryClient defaults.
    - [x] Define query key conventions.
    - [x] Add typed query hooks.
    - [x] Configure stale/cache behavior intentionally.
    - [x] Handle loading, error, and empty states.
    - [x] Invalidate/update cache after successful mutations.
- [x] **P3-05: Add API error handling**
  - Requirement: Provide user-friendly API failure feedback.
  - Acceptance criteria:
    - [x] Handle network failures.
    - [x] Handle API validation errors.
    - [x] Handle not-found responses.
    - [x] Handle server errors.
    - [x] Display retry action only where retry is appropriate.
    - [x] Prevent duplicate mutation submissions.

## Phase 4 — Overview Dashboard

### Tasks
- [x] **P4-01: Build KPI cards**
  - Requirement: Summarize Fleet data.
  - Acceptance criteria:
    - [x] Total sites.
    - [x] Total devices.
    - [x] Device status summary.
    - [x] Alert summary.
    - [x] Use verified API fields and documented calculation rules.
    - [x] Show loading, error, and empty states.
- [x] **P4-02: Build device status chart**
  - Requirement: Visualize device status distribution.
  - Acceptance criteria:
    - [x] Use Recharts.
    - [x] Derive values from Fleet API data.
    - [x] Include labels/legend/tooltips.
    - [x] Handle zero/empty data.
- [x] **P4-03: Build telemetry charts**
  - Requirement: Visualize readings over time.
  - Acceptance criteria:
    - [x] Select metric only when supported by returned data.
    - [x] Plot timestamp and value.
    - [x] Handle missing/invalid values.
    - [x] Add tooltip and readable axes.
- [x] **P4-04: Build alert summary visualization**
  - Requirement: Show alerts by severity/status.
  - Acceptance criteria:
    - [x] Aggregate alerts using verified schema.
    - [x] Include legend and tooltip.
    - [x] Support empty data.
- [x] **P4-05: Add dashboard date/range controls**
  - Requirement: Allow users to change the telemetry range.
  - Acceptance criteria:
    - [x] Controls update query parameters or data selection.
    - [x] Validate range.
    - [x] Keep UI state predictable.
    - [x] Loading state during refresh.

## Phase 5 — Sites & Device Management

### Tasks
- [x] **P5-01: Implement Sites list**
  - Requirement: Browse site records.
  - Acceptance criteria:
    - [x] Fetch sites from API.
    - [x] Render table/cards.
    - [x] Search/filter only supported fields.
    - [x] Pagination if API supports it; otherwise implement documented client-side behavior.
    - [x] Loading/error/empty states.
- [x] **P5-02: Implement Site detail**
  - Requirement: View a site and associated devices.
  - Acceptance criteria:
    - [x] Fetch site detail.
    - [x] Show site metadata from verified schema.
    - [x] Show related devices using supported endpoint/query.
    - [x] Handle invalid site ID.
- [x] **P5-03: Implement supported Site mutations**
  - Requirement: Create, edit, delete sites where API supports them.
  - Acceptance criteria:
    - [x] Form validation.
    - [x] Confirm destructive action.
    - [x] Submit mutation.
    - [x] Show success/error feedback.
    - [x] Refresh/invalidate relevant queries.
- [x] **P5-04: Implement Devices list**
  - Requirement: Browse and manage device records.
  - Acceptance criteria:
    - [x] Fetch devices.
    - [x] Render device table.
    - [x] Search/filter by verified fields.
    - [x] Sort.
    - [x] Pagination.
    - [x] Show device status.
- [x] **P5-05: Implement Device detail**
  - Requirement: Inspect one device.
  - Acceptance criteria:
    - [x] Fetch device detail.
    - [x] Display device properties based on schema.
    - [x] Show site relationship.
    - [x] Show latest readings if supported.
    - [x] Show associated alerts/commands if supported.
    - [x] Handle not-found and loading states.
- [x] **P5-06: Implement supported Device mutations**
  - Requirement: Use API-supported device create/update/delete actions.
  - Acceptance criteria:
    - [x] Verify mutation payload schema.
    - [x] Validate form inputs.
    - [x] Confirm destructive operations.
    - [x] Update/invalidate query cache.
    - [x] Display mutation feedback.

## Phase 6 — Telemetry Explorer & Large Data

### Tasks
- [x] **P6-01: Implement readings/telemetry view**
  - Requirement: Explore readings from Fleet API.
  - Acceptance criteria:
    - [x] Use verified readings endpoint and parameters.
    - [x] Display timestamp, metric, value, and device relationship when provided.
    - [x] Handle missing or unexpected fields safely.
- [x] **P6-02: Add filters and search**
  - Requirement: Filter telemetry efficiently.
  - Acceptance criteria:
    - [x] Device/site filter where supported.
    - [x] Metric filter based on available metrics.
    - [x] Time range.
    - [x] Debounced text search only for searchable fields.
    - [x] Clear filters action.
- [x] **P6-03: Add pagination/infinite loading**
  - Requirement: Avoid loading/rendering excessive records at once.
  - Acceptance criteria:
    - [x] Use API pagination if available.
    - [x] Otherwise document and implement bounded client-side pagination.
    - [x] Infinite loading does not duplicate records.
    - [x] Loading-more and end-of-list states.
- [x] **P6-04: Implement virtualization**
  - Requirement: Efficiently render long lists.
  - Acceptance criteria:
    - [x] Use TanStack Virtual for a large list/table.
    - [x] Only visible/overscan rows are rendered.
    - [x] Preserve row key stability.
    - [x] Verify scrolling and resizing.
- [x] **P6-05: Add telemetry chart controls**
  - Requirement: Change metric/device/range without breaking chart.
  - Acceptance criteria:
    - [x] Typed metric selection.
    - [x] Device selection.
    - [x] Range selection.
    - [x] Empty/loading/error states.
    - [x] Chart responds to filter changes.

## Phase 7 — Realtime Monitoring

### Tasks
- [x] **P7-01: Verify realtime API protocol and payload**
  - Requirement: Confirm WebSocket/SSE endpoint and event schemas.
  - Acceptance criteria:
    - [x] Record exact endpoint.
    - [x] Record connection requirements.
    - [x] Record event names and payloads.
    - [x] Record heartbeat/reconnect guidance if documented.
- [x] **P7-02: Implement realtime connection manager**
  - Requirement: Keep connection logic out of page components.
  - Acceptance criteria:
    - [x] Create connection manager/service.
    - [x] Track connecting/connected/disconnected/error states.
    - [x] Avoid duplicate connections.
    - [x] Clean up listeners and connection on dispose.
- [x] **P7-03: Implement reconnect and retry**
  - Requirement: Recover from transient connection failures.
  - Acceptance criteria:
    - [x] Exponential backoff.
    - [x] Retry limit or safe retry policy.
    - [x] Reset retry counter after successful connection.
    - [x] Display connection state.
- [x] **P7-04: Implement heartbeat/health detection**
  - Requirement: Detect stale connections if protocol allows.
  - Acceptance criteria:
    - [x] Use protocol heartbeat if documented.
    - [x] Otherwise use safe client-side stale-event detection.
    - [x] Do not invent unsupported server messages.
- [x] **P7-05: Integrate realtime with query cache**
  - Requirement: Keep REST and realtime state consistent.
  - Acceptance criteria:
    - [x] Parse events with typed schemas.
    - [x] Update or invalidate affected query keys.
    - [x] Avoid duplicate event application.
    - [x] Handle malformed events gracefully.
- [x] **P7-06: Add realtime UI**
  - Requirement: Expose connection and live data state.
  - Acceptance criteria:
    - [x] Connection badge.
    - [x] Last update timestamp.
    - [x] Live telemetry updates.
    - [x] Live alerts/events if supported.
    - [x] Pause/resume live view if useful.

## Phase 8 — Alerts

### Tasks
- [x] **P8-01: Implement Alerts list**
  - Requirement: Browse alert records.
  - Acceptance criteria:
    - [x] Fetch alerts.
    - [x] Render severity, status, type, device/site, timestamp from verified schema.
    - [x] Search/filter.
    - [x] Pagination or bounded list.
    - [x] Loading/error/empty states.
- [x] **P8-02: Implement Alert detail**
  - Requirement: Inspect alert details.
  - Acceptance criteria:
    - [x] Display verified alert fields.
    - [x] Link related device/site.
    - [x] Handle missing relationships.
- [x] **P8-03: Implement alert actions**
  - Requirement: Support API-provided status actions.
  - Acceptance criteria:
    - [x] Verify supported actions and payloads.
    - [x] Add confirmation where appropriate.
    - [x] Submit action.
    - [x] Show success/error feedback.
    - [x] Refresh/invalidate affected data.
- [x] **P8-04: Realtime alert notifications**
  - Requirement: Notify user when supported new alert events arrive.
  - Acceptance criteria:
    - [x] Notification does not duplicate events.
    - [x] Respect notification preferences.
    - [x] Provide link to alert detail.

## Phase 9 — Commands

### Tasks
- [x] **P9-01: Build command form**
  - Requirement: Create a typed command UI.
  - Acceptance criteria:
    - [x] Select device.
    - [x] Select only supported command types.
    - [x] Show command-specific parameters.
    - [x] Validate parameters.
    - [x] Confirmation step for potentially disruptive commands.
- [x] **P9-02: Submit commands**
  - Requirement: Send command through Fleet API.
  - Acceptance criteria:
    - [x] Verify request schema.
    - [x] Prevent duplicate submit.
    - [x] Display response/status.
    - [x] Handle errors.
    - [x] Refresh command/device data as appropriate.
- [x] **P9-03: Command history**
  - Requirement: Track submitted commands.
  - Acceptance criteria:
    - [x] Display available command records.
    - [x] Show status transitions if returned/streamed.
    - [x] Filter/search.
    - [x] Handle missing data gracefully.

## Phase 10 — Authentication Demo & RBAC

### Tasks
- [x] **P10-01: Implement mock login/logout**
  - Requirement: Demo-only user session.
  - Acceptance criteria:
    - [x] Login form validation.
    - [x] Demo account documented.
    - [x] Login/logout state.
    - [x] Persist demo session only if appropriate.
    - [x] Clearly document that this is not production authentication.
- [x] **P10-02: Implement protected routes**
  - Requirement: Restrict page access based on demo session.
  - Acceptance criteria:
    - [x] Redirect unauthenticated users.
    - [x] Return to intended page after login where appropriate.
    - [x] Handle unauthorized route.
- [x] **P10-03: Implement role/permission model**
  - Requirement: Demonstrate UI authorization.
  - Acceptance criteria:
    - [x] Define Admin, Operator, Viewer.
    - [x] Define permission constants.
    - [x] Implement permission-check utility/hook.
    - [x] Hide/disable unauthorized UI actions.
    - [x] Test role matrix.
    - [x] Document frontend-only limitations.

## Phase 11 — Settings & UX Polish

### Tasks
- [x] **P11-01: User preferences**
  - Requirement: Store non-sensitive UI preferences.
  - Acceptance criteria:
    - [x] Theme preference.
    - [x] Sidebar preference.
    - [x] Dashboard widget preference if implemented.
    - [x] Persist and restore preferences.
- [x] **P11-02: UX states and feedback**
  - Requirement: Consistent user feedback.
  - Acceptance criteria:
    - [x] Loading skeletons.
    - [x] Empty states.
    - [x] Error messages.
    - [x] Success notifications.
    - [x] Confirmation for destructive actions.
    - [x] Retry controls where appropriate.
- [x] **P11-03: Accessibility basics**
  - Requirement: Usable controls and navigation.
  - Acceptance criteria:
    - [x] Keyboard navigation.
    - [x] Visible focus.
    - [x] Semantic labels.
    - [x] Adequate contrast.
    - [x] Dialog focus behavior.

## Phase 12 — Performance Optimization

### Tasks
- [x] **P12-01: Profile dashboard and list views**
  - Requirement: Identify measurable performance issues before optimizing.
  - Acceptance criteria:
    - [x] Record baseline for representative data.
    - [x] Identify costly renders or transformations.
    - [x] Document findings.
- [x] **P12-02: Optimize rendering**
  - Requirement: Reduce avoidable work.
  - Acceptance criteria:
    - [x] Apply `React.memo` only where beneficial.
    - [x] Apply `useMemo` for measured expensive calculations.
    - [x] Apply `useCallback` where stable callbacks benefit memoized children.
    - [x] Verify behavior remains correct.
- [x] **P12-03: Code splitting and lazy loading**
  - Requirement: Reduce initial bundle and defer non-critical screens.
  - Acceptance criteria:
    - [x] Lazy-load route modules.
    - [x] Add Suspense fallbacks.
    - [x] Verify route chunks build correctly.
- [x] **P12-04: Bundle and runtime review**
  - Requirement: Inspect production output.
  - Acceptance criteria:
    - [x] Review bundle size.
    - [x] Remove unused dependencies/code.
    - [x] Confirm production build works.
    - [x] Record optimization notes.

## Phase 13 — Testing & Quality

### Tasks
- [x] **P13-01: Test utilities**
  - Requirement: Set up reusable test infrastructure.
  - Acceptance criteria:
    - [x] Configure Vitest.
    - [x] Configure React Testing Library.
    - [x] Configure test setup file.
    - [x] Provide QueryClient test wrapper.
    - [x] Mock API requests consistently.
- [x] **P13-02: Unit tests**
  - Requirement: Test pure functions and core logic.
  - Acceptance criteria:
    - [x] Test formatters.
    - [x] Test data transformations.
    - [x] Test filter/sort utilities.
    - [x] Test permission helpers.
    - [x] Test retry/backoff logic.
- [x] **P13-03: Component tests**
  - Requirement: Test critical UI states and interactions.
  - Acceptance criteria:
    - [x] Metric card.
    - [x] Status badge.
    - [x] Search/filter controls.
    - [x] Form validation.
    - [x] Table loading/empty/error/data states.
- [x] **P13-04: Integration tests**
  - Requirement: Verify important user flows.
  - Acceptance criteria:
    - [x] API success and failure behavior.
    - [x] Device filter flow.
    - [x] Alert action flow.
    - [x] Command submission flow.
    - [x] Protected route flow.
- [x] **P13-05: Quality gates**
  - Requirement: Ensure checks run locally.
  - Acceptance criteria:
    - [x] Lint passes.
    - [x] Type checking passes.
    - [x] Tests pass.
    - [x] Production build passes.

## Phase 14 — CI/CD & Deployment

### Tasks
- [x] **P14-01: Configure GitHub Actions**
  - Requirement: Automate checks on push and pull request.
  - Acceptance criteria:
    - [x] Install dependencies in workflow.
    - [x] Run lint.
    - [x] Run type check.
    - [x] Run tests.
    - [x] Run build.
    - [x] Fail workflow when a required check fails.
- [x] **P14-02: Deploy demo**
  - Requirement: Publish portfolio demo.
  - Acceptance criteria:
    - [x] Choose hosting platform.
    - [x] Configure build settings.
    - [x] Configure environment variables if required.
    - [x] Deploy successfully.
    - [x] Verify routes and refresh behavior.
- [x] **P14-03: Environment and configuration**
  - Requirement: Avoid committing secrets/configuration that should be private.
  - Acceptance criteria:
    - [x] Create `.env.example`.
    - [x] Document required variables.
    - [x] Keep real secrets out of Git.
    - [x] Confirm API usage complies with provider terms.

## Phase 15 — Documentation & Portfolio

### Tasks
- [x] **P15-01: Write README**
  - Requirement: Explain the project clearly.
  - Acceptance criteria:
    - [x] Project summary.
    - [x] Features.
    - [x] Tech stack.
    - [x] Screenshots.
    - [x] Demo URL.
    - [x] Local setup instructions.
    - [x] Demo credentials if applicable.
    - [x] Known limitations.
- [x] **P15-02: Document architecture**
  - Requirement: Make technical decisions explainable.
  - Acceptance criteria:
    - [x] Folder architecture.
    - [x] API/data flow.
    - [x] State management decisions.
    - [x] Realtime flow.
    - [x] Error handling.
    - [x] Performance decisions.
- [x] **P15-03: Create portfolio evidence**
  - Requirement: Show completed work, not just code.
  - Acceptance criteria:
    - [x] Capture overview screenshot.
    - [x] Capture device management screenshot.
    - [x] Capture telemetry/realtime screenshot.
    - [x] Capture alerts/commands screenshot.
    - [x] Record a short demo walkthrough if possible.
- [x] **P15-04: Prepare interview notes**
  - Requirement: Be able to explain implementation choices.
  - Acceptance criteria:
    - [x] Why TanStack Query vs Zustand.
    - [x] API caching/invalidation.
    - [x] Realtime reconnect strategy.
    - [x] Virtualization and performance.
    - [x] Component architecture.
    - [x] Testing approach.
    - [x] Limitations and trade-offs.

---

## 5. Definition of Done (DoD)

A task is considered done only when:

- [x] Acceptance criteria are satisfied.
- [x] TypeScript types are correct; no avoidable `any`.
- [x] UI includes loading, empty, and error states where applicable.
- [x] Responsive behavior is checked at relevant screen sizes.
- [x] No obvious console errors.
- [x] Tests added/updated for critical logic.
- [x] Lint and type checks pass.
- [x] Code is reviewed by self against task requirements.
- [x] Changes are committed with a meaningful message.
- [x] Documentation is updated if behavior or setup changes.

---

## 6. Progress Summary

Update these manually as the project progresses.

| Phase | Status | Notes |
|---|---|---|
| Phase 0 — Planning & API Verification | Done | docs/tasks/P0-01.md to P0-03.md |
| Phase 1 — Project Setup & Foundation | Done | docs/tasks/P1-01.md to P1-06.md |
| Phase 2 — Design System & App Shell | Done | docs/tasks/P2-01.md to P2-04.md |
| Phase 3 — API Layer & Data Fetching | Done | docs/tasks/P3-01.md to P3-05.md |
| Phase 4 — Overview Dashboard | Done | docs/tasks/P4-01.md to P4-05.md |
| Phase 5 — Sites & Device Management | Done | docs/tasks/P5-01.md to P5-06.md |
| Phase 6 — Telemetry Explorer & Large Data | Done | docs/tasks/P6-01.md to P6-05.md |
| Phase 7 — Realtime Monitoring | Done | docs/tasks/P7-01.md to P7-06.md |
| Phase 8 — Alerts | Done | docs/tasks/P8-01.md to P8-04.md |
| Phase 9 — Commands | Done | docs/tasks/P9-01.md to P9-03.md |
| Phase 10 — Authentication Demo & RBAC | Done | docs/tasks/P10-01.md to P10-03.md |
| Phase 11 — Settings & UX Polish | Done | docs/tasks/P11-01.md to P11-03.md |
| Phase 12 — Performance Optimization | Done | docs/tasks/P12-01.md to P12-04.md |
| Phase 13 — Testing & Quality | Done | docs/tasks/P13-01.md to P13-05.md |
| Phase 14 — CI/CD & Deployment | Done | docs/tasks/P14-01.md to P14-03.md |
| Phase 15 — Documentation & Portfolio | Done | docs/tasks/P15-01.md to P15-04.md |

### Status Legend

- `Not started` — Work has not begun.
- `In progress` — Work is underway.
- `Blocked` — Waiting on a dependency or decision.
- `Done` — Acceptance criteria completed and verified.

---

## 7. Suggested Commit Convention

Use short, descriptive commit messages:

- `chore: initialize vite react typescript`
- `feat: add responsive application shell`
- `feat: integrate fleet devices endpoint`
- `feat: implement device filters`
- `feat: add telemetry charts`
- `feat: implement websocket connection manager`
- `test: add alert components tests`
- `perf: virtualize telemetry list`
- `docs: add project setup guide`

---

## 8. Recommended Execution Order

1. Phase 0 — verify API and document schemas.
2. Phase 1 — create project and development tooling.
3. Phase 2 — build layout and reusable components.
4. Phase 3 — API client, types, query hooks.
5. Phase 4 — dashboard.
6. Phase 5 — sites and devices.
7. Phase 6 — telemetry and large-data handling.
8. Phase 7 — realtime.
9. Phase 8 — alerts.
10. Phase 9 — commands.
11. Phase 10 — auth and RBAC demo.
12. Phase 11 — UX polish.
13. Phase 12 — performance.
14. Phase 13 — tests and quality gates.
15. Phase 14 — CI/CD and deployment.
16. Phase 15 — portfolio documentation.

---

## 9. Project Notes

- This is a learning and portfolio project, not a production IoT control system.
- Verify Fleet API behavior as implementation begins; the provider may change its contract or limits.
- Never expose secrets in frontend environment variables. Vite `VITE_*` variables are bundled into client code.
- Frontend RBAC is for demonstrating UI access control; production authorization must be enforced by a backend.
- Mark a checkbox only after the task meets its acceptance criteria.
