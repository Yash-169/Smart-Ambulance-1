# Implementation Plan

Implementation begins only after the team accepts the technical baseline and the coding agent has inspected the workspace.

## Phase 0 — Confirm constraints

- Confirm hackathon rules, deadline, team size and judging rubric.
- Confirm PWA is permitted.
- Confirm no real provider integration is expected for judging.
- Confirm map provider and budget.

## Phase 1 — Foundation

- Scaffold Next.js App Router TypeScript project.
- Configure Tailwind, linting, type checking, Vitest and Playwright.
- Add environment validation.
- Connect Supabase server/client safely.
- Add shared layout, role route guards and persistent emergency warning.

**Exit check:** app builds, auth session works, secrets remain server-side.

## Phase 2 — Database and roles

- Create enums/tables/indexes/migrations.
- Add RLS policies.
- Create fictional providers, ambulances, drivers and roles.
- Add seed/reset workflow.

**Exit check:** role-isolation tests pass with authenticated non-admin clients.

## Phase 3 — Patient request flow

- Add GPS/manual location picker.
- Add booking form and server validation.
- Add create/get booking API and event history.

**Exit check:** patient creates and sees own request only.

## Phase 4 — Driver workflow

- Add assigned-vehicle screen.
- Add availability, accept/decline and state updates.
- Add location simulator and optional foreground GPS source.

**Exit check:** driver sees only own assignment and invalid transitions are rejected.

## Phase 5 — Dispatcher and matching

- Add request queue and fleet list/map.
- Implement candidate eligibility and ranking.
- Add atomic assignment transaction.
- Add decline/timeout/reassignment path.

**Exit check:** race test proves no vehicle can be double-assigned.

## Phase 6 — Patient tracking

- Add realtime subscription scoped to own active booking.
- Add location marker, status timeline, route and ETA metadata.
- Add simulated/live visual labels and stale-data state.

**Exit check:** patient sees only assigned vehicle and correct source labels.

## Phase 7 — Hardening and judging

- Add failure states and accessible map/list alternative.
- Run unit/integration/E2E/security tests.
- Deploy staging build.
- Rehearse demo and reset.
- Prepare known-limitations slide.

**Exit check:** all MVP acceptance checks are demonstrated, test results documented and no real data/secrets are present.

## Work splitting suggestion

For a small team, split by vertical slice rather than separate isolated layers:

- Member 1: patient request/tracking screens.
- Member 2: dispatcher dashboard/matching flow.
- Member 3: driver workflow/location simulator.
- Member 4 (if available): Supabase schema/RLS/integration tests and deployment.

One person must own final integration, status contracts and shared types to avoid conflicting assumptions.
