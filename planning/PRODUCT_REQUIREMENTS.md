# Product Requirements Summary

## Product
Smart Ambulance Response & Coordination Platform.

## Primary users
Patient/attendant, driver, dispatcher and administrator.

## Core value proposition
A patient/attendant can submit a pickup request; a dispatcher can identify and confirm a suitable, available, location-fresh participating vehicle; the assigned driver can acknowledge and update status; and the patient can see the assigned demo vehicle's progress.

## MVP must-haves

1. Emergency fallback banner: Maharashtra 108 / 112.
2. Patient request with GPS and manual location.
3. Synthetic provider, ambulance and driver registry.
4. Driver availability, assignment acknowledgement and status updates.
5. Dispatcher queue, fleet view, recommendations and confirmation.
6. Eligibility filters: provider verification, operational status, driver duty, availability, assignment lock, location freshness and dispatcher-selected capability.
7. Realtime status and simulated/foreground location tracking.
8. ETA source and last-updated timestamp.
9. Booking event timeline.
10. Authentication, RLS and role-based access.

## Non-goals
No clinical triage, symptom prediction, public dispatch, government integration, hospital bed integration, payments, production-grade background GPS, voice call centre, native apps or AI model.

## Measures
- End-to-end demo completion rate.
- Booking-to-dispatch workflow timestamps.
- Percentage of candidate vehicles correctly excluded in tests.
- Assignment race test passes.
- Patient/driver data isolation tests pass.
- Tracking update visibly labelled simulated or live.
- All demo participants can complete their role workflow.

## Important copy
“Prototype only — not an emergency service. This app does not contact emergency dispatch. In Maharashtra call 108 for ambulance assistance or 112 for emergency response.”
