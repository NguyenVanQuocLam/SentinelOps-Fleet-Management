# MVP and milestones

Sequence follows `PROJECT_PLAN.md` section 8.

## MVP

The first usable slice is:

1. App shell and route map.
2. Fleet REST client, types, and TanStack Query hooks.
3. Overview dashboard (KPI cards, status chart, telemetry chart, alert summary, range control).
4. Devices list and detail.
5. Telemetry explorer.
6. Alerts list and detail.

Sites CRUD, commands, and realtime land immediately after that REST slice, still before auth polish, performance, tests, CI, and docs. They are not deferred past the data layer; they are not part of the first screen that has to work.

## After REST

- Realtime connection manager, reconnect, and cache updates.
- Commands form, submit, and history.
- Mock sign-in, protected routes, and Admin / Operator / Viewer UI checks.

## Later phases

- Settings and shared empty/error/loading patterns.
- Render and bundle notes, route-level code splitting.
- Vitest coverage for formatters, permissions, backoff, and critical UI.
- GitHub Actions: lint, typecheck, test, build.
- README, architecture notes, and interview notes.

Deployment of a public URL needs a git host. The workflow and `.env.example` are in the repo so a host can be attached without changing the app.
