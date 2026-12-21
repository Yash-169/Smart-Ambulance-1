-- Synthetic seed data for Smart Ambulance 1 (Pune demo geography)
-- All providers, vehicles, and locations are fictional.

insert into providers (id, name, status, service_area_label, is_demo) values
  ('11111111-1111-4111-8111-111111111101', 'Sahyadri Demo Care Fleet', 'VERIFIED', 'Central & West Pune (Demo)', true),
  ('11111111-1111-4111-8111-111111111102', 'Deccan Rapid Demo Transport', 'VERIFIED', 'East & South Pune (Demo)', true),
  ('11111111-1111-4111-8111-111111111103', 'Unverified Test Operator', 'PENDING', 'Pune Fringe (Demo)', true)
on conflict (id) do nothing;

insert into ambulances (id, provider_id, vehicle_label, category, capabilities, availability, is_active, is_demo) values
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'DEMO-AMB-01', 'BLS', '{"oxygen": true, "stretcher": true}'::jsonb, 'AVAILABLE', true, true),
  ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', 'DEMO-AMB-02', 'ALS', '{"oxygen": true, "defibrillator": true, "ventilator": true}'::jsonb, 'AVAILABLE', true, true),
  ('22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111102', 'DEMO-AMB-03', 'BLS', '{"oxygen": true, "stretcher": true}'::jsonb, 'AVAILABLE', true, true),
  ('22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111102', 'DEMO-AMB-04', 'ALS', '{"oxygen": true, "defibrillator": true}'::jsonb, 'ASSIGNED', true, true),
  ('22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111101', 'DEMO-AMB-05', 'BLS', '{"oxygen": true}'::jsonb, 'AVAILABLE', true, true),
  ('22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111103', 'DEMO-AMB-06', 'BLS', '{"oxygen": true}'::jsonb, 'AVAILABLE', true, true)
on conflict (id) do nothing;

-- Seed initial simulator locations around Pune (Shivajinagar, Deccan, Koregaon Park, Kothrud, Hadapsar)
insert into ambulance_locations (ambulance_id, lat, lng, accuracy_meters, source, is_simulated, recorded_at) values
  ('22222222-2222-4222-8222-222222222201', 18.5308, 73.8475, 12, 'SIMULATOR', true, now()),
  ('22222222-2222-4222-8222-222222222202', 18.5167, 73.8415, 10, 'SIMULATOR', true, now()),
  ('22222222-2222-4222-8222-222222222203', 18.5362, 73.8939, 15, 'SIMULATOR', true, now()),
  ('22222222-2222-4222-8222-222222222204', 18.5074, 73.8077, 14, 'SIMULATOR', true, now()),
  ('22222222-2222-4222-8222-222222222205', 18.5089, 73.9259, 18, 'SIMULATOR', true, now() - interval '10 minutes'),
  ('22222222-2222-4222-8222-222222222206', 18.5520, 73.8010, 20, 'SIMULATOR', true, now());
