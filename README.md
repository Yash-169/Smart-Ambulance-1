# Smart Ambulance 1

A simulation-first emergency-transport coordination prototype built with Next.js App Router, TypeScript, Tailwind CSS, Supabase PostgreSQL/Auth/Realtime, and a mock/Google Routes adapter.

> **Prototype only — not an emergency service.** This application does not contact ambulance dispatch. In Maharashtra, call **108** for ambulance assistance or **112** for emergency response. Do not use this demo to seek real emergency help.

## Key Capabilities

- **Patient / Attendant (`/request`, `/booking/[bookingId]`)**: Request a demo ambulance using browser GPS or Pune demo landmarks/manual pin correction, view status timeline, and track only the assigned vehicle with explicit `SIMULATED` / `BROWSER_GPS` source and freshness labels.
- **Dispatcher (`/dispatcher`)**: View incoming requests and fleet status, filter and rank eligible vehicles (excluding unverified, offline, busy, or stale-location ambulances), confirm atomic assignments, and handle reassignments/cancellations.
- **Driver (`/driver`)**: Manage vehicle availability, accept/decline offered assignments with structured reason codes, progress through valid trip transitions (`ACCEPTED -> EN_ROUTE -> ARRIVED -> TRANSPORTING -> COMPLETED`), and emit simulated or foreground GPS updates.
- **Admin (`/admin`)**: Manage synthetic demo providers, verification status, vehicles, and driver-vehicle links.

## Quick Start (Demo Mode)

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. With `DEMO_MODE=true` and `ROUTES_PROVIDER=mock`, the app runs out-of-the-box with synthetic Pune fleet data and simulated routing.

To connect a live Supabase project, fill `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`, and apply `supabase/migrations/0001_initial_schema.sql` and `supabase/seed.sql`.

## Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
