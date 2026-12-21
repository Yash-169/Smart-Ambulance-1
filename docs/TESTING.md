# Testing Strategy

## 1. Test layers

### Unit tests (Vitest)

Test pure business rules:
- candidate eligibility;
- capability filter;
- stale location calculation;
- distance pre-ranking;
- ETA provider fallback labels;
- booking state machine;
- assignment acknowledgement/decline handling;
- input validators.

### Integration tests

Use a dedicated test Supabase project or isolated database fixtures:
- create booking and event atomically;
- assignment transaction prevents double allocation;
- driver can update only their linked vehicle;
- patient can read only own booking and assigned vehicle location;
- driver cannot read other bookings;
- dispatcher/admin permissions behave as intended;
- event history is appended for every accepted state transition.

### End-to-end tests (Playwright)

1. Patient signs in and creates a booking using a test location.
2. Dispatcher sees the request.
3. Candidate list excludes offline, stale, unverified and busy vehicles.
4. Dispatcher assigns recommended vehicle.
5. Driver accepts and updates trip states.
6. Patient tracking screen receives simulated position and status.
7. Booking completes and driver becomes available only after explicit status/availability update.

## 2. Negative and edge tests

- Location permission denied; manual entry used.
- Coordinates outside valid latitude/longitude range.
- No suitable vehicle.
- Provider not verified.
- Driver off duty.
- Vehicle out of service or already assigned.
- Location older than stale threshold.
- Routing provider times out or returns malformed data.
- Driver declines assignment.
- Driver acknowledgement timeout.
- Patient attempts to view another booking.
- Patient attempts to query fleet location.
- Two dispatchers attempt same vehicle concurrently.
- Two vehicles submitted for same active booking concurrently.
- Driver posts update for a vehicle not linked to their account.
- Invalid state transition.
- Realtime connection drops and recovers.
- Browser tab is suspended and location becomes stale.

## 3. Security regression tests

For each table, verify both positive and negative RLS cases. Never infer success from a query working with service-role credentials; test with actual authenticated roles.

## 4. Manual test devices

- Android Chrome on a phone.
- Desktop Chrome for dispatcher.
- Optional Safari/iOS smoke test.

Verify HTTPS geolocation outside localhost, touch targets, focus visibility, map/list alternative, network disconnect message and emergency fallback.

## 5. Demo acceptance

See `PROJECT_SPEC.md` Section 19. The team must report tests actually run. Do not say “all tests pass” unless commands completed successfully and results were observed.
