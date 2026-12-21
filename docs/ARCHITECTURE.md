# Architecture

## 1. Overview

Use a single Next.js application with role-specific pages and server-side Route Handlers. Supabase provides managed authentication, PostgreSQL persistence and realtime subscriptions. The application is a modular monolith; do not split it into microservices for the hackathon.

```mermaid
flowchart TB
  Patient[Patient / Attendant PWA]
  Driver[Driver PWA]
  Dispatcher[Dispatcher Dashboard]
  Admin[Admin Console]
  Next[Next.js App + Route Handlers]
  Services[Server Services\nBooking / Matching / Assignment / Location]
  SupabaseAuth[Supabase Auth]
  DB[(Supabase PostgreSQL\nRLS + Events)]
  Realtime[Supabase Realtime]
  Maps[Google Maps + Routes Adapter]
  Mock[Demo Simulator + Mock Routes]
  Patient --> Next
  Driver --> Next
  Dispatcher --> Next
  Admin --> Next
  Next --> SupabaseAuth
  Next --> Services
  Services --> DB
  Services --> Maps
  Services --> Mock
  DB --> Realtime
  Realtime --> Patient
  Realtime --> Driver
  Realtime --> Dispatcher
```

## 2. Main modules

### Client

- Patient pages: request, booking detail and tracking.
- Driver page: assigned job, availability and location controls.
- Dispatcher page: request queue, fleet map/list, recommendation and assignment.
- Admin page: providers, vehicles and drivers.
- Shared components: emergency fallback banner, location picker, timeline, status badge, map and error state.

### Server

- `bookings`: creates request, returns permitted request details and changes booking state.
- `matching`: filters and ranks eligible vehicles.
- `assignments`: atomic assignment, driver acknowledgement, decline and reassign.
- `locations`: accepts authorised driver location updates and returns only the assigned vehicle's permitted location.
- `providers`: admin-only provider/vehicle management.
- `maps`: provider interface for road-route and ETA lookup.
- `audit`: writes immutable booking events.

### Managed services

- Supabase Auth: identity and sessions.
- PostgreSQL: transactional records and constraints.
- Supabase Realtime: update subscriptions, subject to RLS.
- Google Maps Platform: map display and route/ETA when enabled.
- Mock provider: repeatable synthetic routes and movement.

## 3. Data flow: create request

1. Patient submits pickup latitude/longitude, pickup label, contact number and optional short pickup instruction.
2. Server authenticates the patient and validates coordinates and input lengths.
3. Server creates a `REQUESTED` booking and a corresponding event.
4. Dispatcher dashboard receives an allowed realtime event or refreshes the request list.
5. Patient receives a booking ID and current state.

## 4. Data flow: recommend and assign

1. Dispatcher opens a booking and confirms the demo capability requirement.
2. Server fetches currently available vehicles belonging to verified providers.
3. Server excludes stale location, off-duty driver, inactive vehicle, active assignment and unsuitable capability.
4. Server pre-ranks candidates by geospatial distance and obtains road ETA for a small shortlist if routing is enabled.
5. Server returns candidate list with reasons, freshness, ETA source and warnings.
6. Dispatcher confirms a candidate.
7. Atomic database transaction rechecks booking and vehicle state, creates assignment, marks vehicle assigned, updates booking and writes an event.
8. Driver receives an assignment offer.

## 5. Data flow: driver updates and patient tracking

1. Driver accepts the offer.
2. Driver changes status through permitted transitions.
3. In demo mode, simulator updates synthetic coordinates along seeded route points. In browser GPS mode, the browser sends authorised foreground location updates.
4. Server validates that the authenticated driver is linked to that vehicle and has an active assignment.
5. Only the assigned patient and permitted dispatchers can receive that vehicle's active location.
6. Patient map updates and shows the last update timestamp and whether the position is simulated.

## 6. Matching rules

Eligibility is a hard filter. Ranking happens only after eligibility:

- provider verified and active;
- vehicle active and available;
- driver on duty and linked to vehicle;
- no active assignment;
- GPS update newer than `LOCATION_STALE_SECONDS`;
- capability satisfies a dispatcher-selected requirement;
- within configured demo service radius.

For demo-scale data, Haversine distance can pre-rank candidates. For a larger authorised pilot, use a spatial index / PostGIS query. Road ETA is a separate routing result; straight-line distance must not be represented as road ETA.

## 7. State consistency

All state changes happen through server-side service functions. Use a Postgres transaction or RPC for assignment. Keep an immutable event row for every successful status change. Realtime is a notification channel; the database remains the source of truth. Clients should refresh canonical booking state after reconnect.

## 8. Demo and live adapters

Define stable interfaces such as:

- `RoutingProvider.getRoute(origin, destination)` → route geometry, distance, duration, source, timestamp.
- `LocationSource.getNextLocation(vehicleId)` → coordinate, timestamp, simulated flag.

Implement `MockRoutingProvider` and `DemoLocationSimulator` first. Implement `GoogleRoutesProvider` only when keys, map integration and cost/terms have been checked. Do not allow a mock result to be shown as live.

## 9. Deployment topology

- Next.js hosted on Vercel (or another approved Node-compatible host).
- Supabase project in a region selected by the team after latency/data-residency review.
- Google Maps keys restricted by origin and API; route key server-only.
- Separate development/demo environments where possible.
