# User Journeys

## Patient / attendant

1. Open app; see prototype disclaimer and 108/112 actions.
2. Choose request demo ambulance.
3. Grant location permission or enter address/landmark manually.
4. Correct the pin and enter contact details/pickup instructions.
5. Submit and receive a request ID.
6. Wait for dispatcher review.
7. Once assigned, view vehicle label/category, status, map, ETA source and last-update time.
8. Follow status updates; cancel before en-route or request dispatcher help after dispatch.
9. See completion/unfulfilled outcome.

## Driver

1. Sign in.
2. Confirm vehicle and availability.
3. Receive assignment offer.
4. Accept or decline.
5. If accepted, update en-route, arrived, transporting and completed statuses in sequence.
6. Share simulated or foreground browser GPS location while active.
7. End trip and mark unavailable/available according to demo procedure.

## Dispatcher

1. Sign in.
2. Open incoming request.
3. Confirm pickup and scenario capability.
4. Review eligible candidate list and why each vehicle is eligible.
5. Confirm a vehicle.
6. Monitor driver acknowledgement and trip progress.
7. Handle decline, timeout, no candidate or cancellation.
8. Review event timeline and operational timestamps.

## Administrator

1. Sign in with admin role.
2. Create/activate fictional provider.
3. Register fictional vehicle/category and driver.
4. Set verification state and availability.
5. Review active/demo resources.

## Failure journeys to rehearse

- GPS permission denied → manual location.
- All ambulances unavailable/stale → no match, display fallback.
- Driver declines → booking back to dispatcher review.
- Routing fails → ETA unavailable, no fabricated live estimate.
- Realtime disconnect → stale timestamp warning and API refresh.
