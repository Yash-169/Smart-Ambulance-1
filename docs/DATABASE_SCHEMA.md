# Database Schema

Use Supabase PostgreSQL. Enable Row Level Security on all exposed application tables. Use UUID primary keys and UTC timestamps. Synthetic seed records only.

## 1. Enums

```sql
create type app_role as enum ('PATIENT', 'DRIVER', 'DISPATCHER', 'ADMIN');
create type provider_status as enum ('PENDING', 'VERIFIED', 'SUSPENDED');
create type ambulance_category as enum ('BLS', 'ALS', 'PTV');
create type ambulance_availability as enum ('AVAILABLE', 'UNAVAILABLE', 'ASSIGNED', 'OUT_OF_SERVICE');
create type booking_status as enum (
  'REQUESTED', 'UNDER_REVIEW', 'ASSIGNED', 'ACCEPTED',
  'EN_ROUTE', 'ARRIVED', 'TRANSPORTING', 'COMPLETED',
  'CANCELLED', 'UNFULFILLED'
);
create type assignment_status as enum ('OFFERED', 'ACCEPTED', 'DECLINED', 'EXPIRED', 'WITHDRAWN', 'COMPLETED');
create type location_source as enum ('BROWSER_GPS', 'SIMULATOR');
```

## 2. Tables

### `profiles`

- `id uuid primary key references auth.users(id) on delete cascade`
- `role app_role not null`
- `display_name text`
- `phone text` — private; do not expose in broad list queries
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Role assignment must be admin-controlled or use trusted server-side metadata. Never let a user elevate their own role by updating a profile row.

### `providers`

- `id uuid primary key default gen_random_uuid()`
- `name text not null`
- `status provider_status not null default 'PENDING'`
- `service_area_label text`
- `created_at`, `updated_at timestamptz`
- `is_demo boolean not null default true`

### `ambulances`

- `id uuid primary key default gen_random_uuid()`
- `provider_id uuid not null references providers(id)`
- `vehicle_label text not null unique`
- `category ambulance_category not null`
- `capabilities jsonb not null default '{}'` — verified operational attributes only; do not infer from text.
- `availability ambulance_availability not null default 'UNAVAILABLE'`
- `is_active boolean not null default true`
- `is_demo boolean not null default true`
- `created_at`, `updated_at timestamptz`

### `driver_vehicle_links`

- `id uuid primary key default gen_random_uuid()`
- `driver_id uuid not null references profiles(id)`
- `ambulance_id uuid not null references ambulances(id)`
- `is_on_duty boolean not null default false`
- `created_at timestamptz`
- `ended_at timestamptz null`

Enforce one active vehicle link per driver and one active driver link per vehicle for the MVP.

### `bookings`

- `id uuid primary key default gen_random_uuid()`
- `requester_id uuid not null references profiles(id)`
- `pickup_lat double precision not null`
- `pickup_lng double precision not null`
- `pickup_label text not null`
- `contact_phone text not null` — readable only by booking owner and authorised dispatch roles
- `pickup_instructions text null` — short length limit; not a medical note
- `status booking_status not null default 'REQUESTED'`
- `is_demo boolean not null default true`
- `created_at`, `updated_at timestamptz`
- `cancelled_at timestamptz null`
- `completed_at timestamptz null`

Validation: latitude [-90, 90], longitude [-180, 180]. Use indexes on requester, status and created timestamp.

### `assignments`

- `id uuid primary key default gen_random_uuid()`
- `booking_id uuid not null references bookings(id)`
- `ambulance_id uuid not null references ambulances(id)`
- `driver_id uuid not null references profiles(id)`
- `status assignment_status not null default 'OFFERED'`
- `assigned_by uuid not null references profiles(id)`
- `offered_at timestamptz not null default now()`
- `responded_at timestamptz null`
- `ended_at timestamptz null`
- `decline_reason_code text null`

Use a partial unique index to prevent more than one active assignment per ambulance and prevent more than one active assignment per booking. Define active statuses consistently (`OFFERED`, `ACCEPTED`). The atomic assignment RPC must also lock/recheck both booking and ambulance rows.

### `ambulance_locations`

- `id bigint generated always as identity primary key`
- `ambulance_id uuid not null references ambulances(id)`
- `lat double precision not null`
- `lng double precision not null`
- `accuracy_meters double precision null`
- `source location_source not null`
- `is_simulated boolean not null default true`
- `recorded_at timestamptz not null`
- `received_at timestamptz not null default now()`

Indexes: `(ambulance_id, recorded_at desc)`. Keep retention configurable. The latest valid row provides current position. Avoid retaining precise movement histories longer than required.

### `booking_events`

- `id bigint generated always as identity primary key`
- `booking_id uuid not null references bookings(id)`
- `actor_id uuid null references profiles(id)`
- `event_type text not null`
- `from_status booking_status null`
- `to_status booking_status null`
- `metadata jsonb not null default '{}'`
- `created_at timestamptz not null default now()`

Treat as append-only for application roles. Do not place phone numbers or unnecessary personal details in metadata.

## 3. Relationships

- One provider has many ambulances.
- One driver can have one active vehicle link at a time.
- One booking belongs to one requester.
- One booking can have historical assignment attempts but at most one active assignment.
- One ambulance can have many historical location records.
- One booking has many immutable events.

## 4. Indexes and constraints

- `profiles(role)`
- `providers(status)`
- `ambulances(provider_id, availability, is_active)`
- `driver_vehicle_links(driver_id) where ended_at is null`
- `bookings(requester_id, created_at desc)`
- `bookings(status, created_at)`
- `assignments(booking_id, status)`
- `assignments(ambulance_id, status)`
- `ambulance_locations(ambulance_id, recorded_at desc)`
- `booking_events(booking_id, created_at)`
- Coordinate range constraints.
- Partial unique index preventing multiple concurrent active assignments per vehicle/booking.

## 5. Assignment transaction / RPC

Implement an RPC or server-side transaction that accepts `booking_id`, `ambulance_id`, `dispatcher_id` and a note/reason code. It must:

1. Lock the booking and ambulance rows.
2. Verify dispatcher role in trusted server context.
3. Check booking is in `UNDER_REVIEW`.
4. Verify provider is active/verified, vehicle active/available, driver on duty and location fresh.
5. Confirm no active assignment exists.
6. Insert assignment as `OFFERED`.
7. Update vehicle to `ASSIGNED` and booking to `ASSIGNED`.
8. Insert event.
9. Commit all changes together.

Never rely only on client-side disabled buttons to prevent duplicate assignment.

## 6. Security and RLS summary

Detailed rules are in `SECURITY.md`. At a minimum:

- `profiles`: user can read limited own profile fields; admin can manage role assignments.
- `bookings`: patient can read own booking; dispatcher can read operational bookings; driver can read booking only when assigned.
- `assignments`: patient can read only their own assignment; driver only linked assignments; dispatcher can read permitted operational assignments.
- `ambulance_locations`: driver can insert for their own active vehicle; patient can select only the active assigned vehicle for their own booking; dispatcher can select fleet locations for the provider/region.
- `providers` and `ambulances`: admin manages; dispatcher reads verified operational fleet; patient sees only assigned vehicle's public details.
- `booking_events`: participants read only permitted booking events; writes occur through trusted server functions.

RLS policies must be tested, not merely documented.

## 7. Synthetic seed data

Create 5–20 demo ambulances with:
- fictional provider names;
- fictional vehicle labels such as `DEMO-AMB-01`;
- clearly synthetic driver accounts;
- BLS/ALS categories assigned for demonstration only;
- location points within the chosen demo geography;
- explicit `is_demo=true` and `source='SIMULATOR'`.

Do not seed real provider phone numbers, vehicle registration numbers, patient identities or real patient locations.
