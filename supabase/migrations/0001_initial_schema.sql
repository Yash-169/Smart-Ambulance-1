-- Smart Ambulance 1: Initial Schema, RLS Policies, and Atomic Assignment RPC
-- Synthetic demo data only.

create extension if not exists pgcrypto;

-- 1. Enums
create type app_role as enum ('PATIENT', 'DRIVER', 'DISPATCHER', 'ADMIN');
create type provider_status as enum ('PENDING', 'VERIFIED', 'SUSPENDED');
create type ambulance_category as enum ('BLS', 'ALS', 'PTV');
create type ambulance_availability as enum ('AVAILABLE', 'UNAVAILABLE', 'ASSIGNED', 'OUT_OF_SERVICE');
create type booking_status as enum (
  'REQUESTED',
  'UNDER_REVIEW',
  'ASSIGNED',
  'ACCEPTED',
  'EN_ROUTE',
  'ARRIVED',
  'TRANSPORTING',
  'COMPLETED',
  'CANCELLED',
  'UNFULFILLED'
);
create type assignment_status as enum ('OFFERED', 'ACCEPTED', 'DECLINED', 'EXPIRED', 'WITHDRAWN', 'COMPLETED');
create type location_source as enum ('BROWSER_GPS', 'SIMULATOR');

-- 2. Tables
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role app_role not null default 'PATIENT',
  display_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table providers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status provider_status not null default 'PENDING',
  service_area_label text,
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table ambulances (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references providers(id) on delete cascade,
  vehicle_label text not null unique,
  category ambulance_category not null,
  capabilities jsonb not null default '{}'::jsonb,
  availability ambulance_availability not null default 'UNAVAILABLE',
  is_active boolean not null default true,
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table driver_vehicle_links (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references profiles(id) on delete cascade,
  ambulance_id uuid not null references ambulances(id) on delete cascade,
  is_on_duty boolean not null default false,
  created_at timestamptz not null default now(),
  ended_at timestamptz null
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references profiles(id) on delete cascade,
  pickup_lat double precision not null check (pickup_lat >= -90 and pickup_lat <= 90),
  pickup_lng double precision not null check (pickup_lng >= -180 and pickup_lng <= 180),
  pickup_label text not null check (char_length(pickup_label) between 2 and 160),
  contact_phone text not null check (char_length(contact_phone) between 7 and 24),
  pickup_instructions text null check (pickup_instructions is null or char_length(pickup_instructions) <= 240),
  status booking_status not null default 'REQUESTED',
  idempotency_key text null,
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  cancelled_at timestamptz null,
  completed_at timestamptz null
);

create table assignments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  ambulance_id uuid not null references ambulances(id) on delete cascade,
  driver_id uuid not null references profiles(id) on delete cascade,
  status assignment_status not null default 'OFFERED',
  assigned_by uuid not null references profiles(id),
  offered_at timestamptz not null default now(),
  responded_at timestamptz null,
  ended_at timestamptz null,
  decline_reason_code text null
);

create table ambulance_locations (
  id bigint generated always as identity primary key,
  ambulance_id uuid not null references ambulances(id) on delete cascade,
  lat double precision not null check (lat >= -90 and lat <= 90),
  lng double precision not null check (lng >= -180 and lng <= 180),
  accuracy_meters double precision null check (accuracy_meters is null or accuracy_meters >= 0),
  source location_source not null,
  is_simulated boolean not null default true,
  recorded_at timestamptz not null,
  received_at timestamptz not null default now()
);

create table booking_events (
  id bigint generated always as identity primary key,
  booking_id uuid not null references bookings(id) on delete cascade,
  actor_id uuid null references profiles(id),
  event_type text not null,
  from_status booking_status null,
  to_status booking_status null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 3. Indexes & Concurrency Constraints
create index idx_profiles_role on profiles(role);
create index idx_providers_status on providers(status);
create index idx_ambulances_provider_avail on ambulances(provider_id, availability, is_active);
create unique index uq_active_driver_link on driver_vehicle_links(driver_id) where ended_at is null;
create unique index uq_active_vehicle_link on driver_vehicle_links(ambulance_id) where ended_at is null;
create index idx_bookings_requester_created on bookings(requester_id, created_at desc);
create index idx_bookings_status_created on bookings(status, created_at);
create unique index uq_bookings_idempotency on bookings(requester_id, idempotency_key) where idempotency_key is not null;
create index idx_assignments_booking_status on assignments(booking_id, status);
create index idx_assignments_ambulance_status on assignments(ambulance_id, status);
create unique index uq_active_assignment_per_booking on assignments(booking_id) where status in ('OFFERED', 'ACCEPTED');
create unique index uq_active_assignment_per_ambulance on assignments(ambulance_id) where status in ('OFFERED', 'ACCEPTED');
create index idx_ambulance_locations_latest on ambulance_locations(ambulance_id, recorded_at desc);
create index idx_booking_events_booking_created on booking_events(booking_id, created_at);

-- 4. Helper for RLS role checks
create or replace function current_app_role()
returns app_role
language sql
stable
security definer
set search_path = public
as $$
  select role from profiles where id = auth.uid();
$$;

-- 5. Enable Row Level Security
alter table profiles enable row level security;
alter table providers enable row level security;
alter table ambulances enable row level security;
alter table driver_vehicle_links enable row level security;
alter table bookings enable row level security;
alter table assignments enable row level security;
alter table ambulance_locations enable row level security;
alter table booking_events enable row level security;

-- 6. RLS Policies
-- Profiles: users read own profile; admins manage all
create policy "profiles_select_own" on profiles
  for select using (id = auth.uid() or current_app_role() in ('ADMIN', 'DISPATCHER'));

create policy "profiles_admin_all" on profiles
  for all using (current_app_role() = 'ADMIN') with check (current_app_role() = 'ADMIN');

-- Providers: admin manages; dispatcher reads verified
create policy "providers_select" on providers
  for select using (current_app_role() in ('ADMIN', 'DISPATCHER'));

create policy "providers_admin_write" on providers
  for all using (current_app_role() = 'ADMIN') with check (current_app_role() = 'ADMIN');

-- Ambulances: admin manages; dispatcher reads; driver reads linked; patient reads only assigned
create policy "ambulances_select" on ambulances
  for select using (
    current_app_role() in ('ADMIN', 'DISPATCHER')
    or exists (
      select 1 from driver_vehicle_links dvl
      where dvl.ambulance_id = ambulances.id and dvl.driver_id = auth.uid() and dvl.ended_at is null
    )
    or exists (
      select 1 from assignments a
      join bookings b on b.id = a.booking_id
      where a.ambulance_id = ambulances.id
        and a.status in ('OFFERED', 'ACCEPTED')
        and b.requester_id = auth.uid()
    )
  );

create policy "ambulances_admin_write" on ambulances
  for all using (current_app_role() = 'ADMIN') with check (current_app_role() = 'ADMIN');

-- Driver vehicle links
create policy "driver_links_select" on driver_vehicle_links
  for select using (driver_id = auth.uid() or current_app_role() in ('ADMIN', 'DISPATCHER'));

create policy "driver_links_admin_write" on driver_vehicle_links
  for all using (current_app_role() = 'ADMIN') with check (current_app_role() = 'ADMIN');

-- Bookings
create policy "bookings_select" on bookings
  for select using (
    requester_id = auth.uid()
    or current_app_role() in ('DISPATCHER', 'ADMIN')
    or exists (
      select 1 from assignments a
      where a.booking_id = bookings.id and a.driver_id = auth.uid() and a.status in ('OFFERED', 'ACCEPTED', 'COMPLETED')
    )
  );

create policy "bookings_insert_patient" on bookings
  for insert with check (requester_id = auth.uid() and current_app_role() = 'PATIENT');

-- Assignments
create policy "assignments_select" on assignments
  for select using (
    driver_id = auth.uid()
    or current_app_role() in ('DISPATCHER', 'ADMIN')
    or exists (
      select 1 from bookings b where b.id = assignments.booking_id and b.requester_id = auth.uid()
    )
  );

-- Ambulance locations
create policy "locations_select" on ambulance_locations
  for select using (
    current_app_role() in ('DISPATCHER', 'ADMIN')
    or exists (
      select 1 from driver_vehicle_links dvl
      where dvl.ambulance_id = ambulance_locations.ambulance_id and dvl.driver_id = auth.uid() and dvl.ended_at is null
    )
    or exists (
      select 1 from assignments a
      join bookings b on b.id = a.booking_id
      where a.ambulance_id = ambulance_locations.ambulance_id
        and a.status in ('OFFERED', 'ACCEPTED')
        and b.requester_id = auth.uid()
    )
  );

create policy "locations_insert_driver" on ambulance_locations
  for insert with check (
    exists (
      select 1 from driver_vehicle_links dvl
      where dvl.ambulance_id = ambulance_locations.ambulance_id
        and dvl.driver_id = auth.uid()
        and dvl.ended_at is null
        and dvl.is_on_duty = true
    )
  );

-- Booking events
create policy "booking_events_select" on booking_events
  for select using (
    current_app_role() in ('DISPATCHER', 'ADMIN')
    or exists (
      select 1 from bookings b where b.id = booking_events.booking_id and b.requester_id = auth.uid()
    )
    or exists (
      select 1 from assignments a where a.booking_id = booking_events.booking_id and a.driver_id = auth.uid()
    )
  );

-- 7. Atomic Assignment RPC
create or replace function assign_ambulance_atomic(
  p_booking_id uuid,
  p_ambulance_id uuid,
  p_dispatcher_id uuid,
  p_note text default null,
  p_stale_seconds integer default 90
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking bookings%rowtype;
  v_ambulance ambulances%rowtype;
  v_provider providers%rowtype;
  v_driver_link driver_vehicle_links%rowtype;
  v_latest_loc ambulance_locations%rowtype;
  v_assignment_id uuid;
begin
  -- Verify dispatcher/admin role
  if not exists (
    select 1 from profiles where id = p_dispatcher_id and role in ('DISPATCHER', 'ADMIN')
  ) then
    raise exception 'FORBIDDEN: dispatcher role required' using errcode = '42501';
  end if;

  -- Lock booking and ambulance rows in deterministic order
  select * into v_booking from bookings where id = p_booking_id for update;
  if not found then
    raise exception 'NOT_FOUND: booking not found' using errcode = 'P0002';
  end if;

  if v_booking.status not in ('REQUESTED', 'UNDER_REVIEW') then
    raise exception 'CONFLICT: booking is not awaiting assignment' using errcode = '23505';
  end if;

  select * into v_ambulance from ambulances where id = p_ambulance_id for update;
  if not found or not v_ambulance.is_active or v_ambulance.availability <> 'AVAILABLE' then
    raise exception 'CONFLICT: ambulance is not available' using errcode = '23505';
  end if;

  select * into v_provider from providers where id = v_ambulance.provider_id;
  if not found or v_provider.status <> 'VERIFIED' then
    raise exception 'CONFLICT: provider is not verified' using errcode = '23505';
  end if;

  select * into v_driver_link
  from driver_vehicle_links
  where ambulance_id = p_ambulance_id and ended_at is null and is_on_duty = true
  limit 1;
  if not found then
    raise exception 'CONFLICT: no on-duty driver linked to ambulance' using errcode = '23505';
  end if;

  select * into v_latest_loc
  from ambulance_locations
  where ambulance_id = p_ambulance_id
  order by recorded_at desc
  limit 1;
  if not found or v_latest_loc.recorded_at < now() - make_interval(secs => p_stale_seconds) then
    raise exception 'CONFLICT: ambulance location is stale or missing' using errcode = '23505';
  end if;

  insert into assignments (booking_id, ambulance_id, driver_id, status, assigned_by)
  values (p_booking_id, p_ambulance_id, v_driver_link.driver_id, 'OFFERED', p_dispatcher_id)
  returning id into v_assignment_id;

  update ambulances set availability = 'ASSIGNED', updated_at = now() where id = p_ambulance_id;
  update bookings set status = 'ASSIGNED', updated_at = now() where id = p_booking_id;

  insert into booking_events (booking_id, actor_id, event_type, from_status, to_status, metadata)
  values (
    p_booking_id,
    p_dispatcher_id,
    'ASSIGNMENT_OFFERED',
    v_booking.status,
    'ASSIGNED',
    jsonb_build_object('ambulanceId', p_ambulance_id, 'assignmentId', v_assignment_id, 'note', coalesce(p_note, ''))
  );

  return v_assignment_id;
end;
$$;
