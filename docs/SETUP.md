# Local Setup

This document describes the intended setup. The package scaffold and migrations are created by the implementation agent after reviewing the specification.

## Prerequisites

- Current Node.js LTS.
- pnpm.
- Git.
- Supabase account/project for Auth, Postgres and Realtime.
- Optional Google Maps Platform project/keys if live map and route mode is enabled.

## Steps

1. Clone the repository.
2. Install dependencies: `pnpm install`.
3. Copy `.env.example` to `.env.local`.
4. Create a Supabase development project and fill in the Supabase URL and anon key.
5. Keep `DEMO_MODE=true` and `ROUTES_PROVIDER=mock` initially.
6. Apply Supabase migrations using Supabase CLI or the project migration workflow.
7. Load synthetic seed data. The seed process should create fictional provider/vehicle records and test users or document how to create users before assigning roles.
8. Start the app with `pnpm dev`.
9. Open `http://localhost:3000`.
10. Sign in with privately shared team demo accounts. Do not place demo passwords in the public README.

## Suggested package scripts

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint .",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:e2e": "playwright test"
}
```

## Google Maps live mode

Only enable live mode after:
- Maps JavaScript API and Routes API are enabled for the project;
- keys are configured in environment variables;
- browser key is restricted by allowed origins and APIs;
- route key is server-only;
- quotas, billing and terms have been reviewed;
- map and route data are displayed in a way permitted by provider terms.

Set `ROUTES_PROVIDER=google`. If any step is incomplete, keep `ROUTES_PROVIDER=mock`.

## Demo mode behaviour

- All fleet vehicles are fictional.
- Synthetic ambulance position is generated from a fixed route sequence.
- UI displays `DEMO` / `SIMULATED` labels on vehicle, location and ETA.
- Use a reset command/script to restore seed state before each judging run.
- Never turn demo mode into a public real dispatch mode by changing a single environment flag.

## Troubleshooting

- **Geolocation unavailable:** use HTTPS or localhost; check browser permission; use manual location entry.
- **Supabase connection fails:** confirm URL/key and project status; never paste the service role key into browser code.
- **Realtime is disconnected:** show a banner and refresh canonical state from API.
- **No eligible vehicles:** verify provider status, vehicle availability, driver link, capability and location timestamp in seed data.
- **No ETA:** check mock/live route provider selection; in live mode check server logs and key restrictions.
