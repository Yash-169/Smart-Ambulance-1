# API Specification

Base path: `/api`  
Content type: `application/json`  
Authentication: Supabase session required for all non-public endpoints. No endpoint may expose the service-role key.

## Common response conventions

- `200 OK`: successful read or mutation.
- `201 Created`: created resource.
- `400 Bad Request`: malformed input or invalid transition.
- `401 Unauthorized`: no valid session.
- `403 Forbidden`: authenticated but wrong role/resource.
- `404 Not Found`: resource unavailable to caller.
- `409 Conflict`: stale state, duplicate assignment or concurrent update.
- `422 Unprocessable Entity`: valid JSON but invalid field values.
- `429 Too Many Requests`: rate limit reached.
- `500 Internal Server Error`: generic message; detailed error is server-logged without leaking secrets.

Every mutation should return a stable `requestId`/`bookingId`, current status, and event timestamp where applicable. Validate request bodies with Zod. Do not trust role, driver ID, provider ID or patient ID supplied in the body; derive identity from the authenticated session.

## 1. Create booking

`POST /api/bookings`  
Role: `patient`

Request:

```json
{
  "pickup": { "lat": 18.5204, "lng": 73.8567 },
  "pickupLabel": "Demo pickup near city centre",
  "contactPhone": "+91XXXXXXXXXX",
  "pickupInstructions": "Use the main gate"
}
```

Rules:
- Coordinates must be valid latitude/longitude.
- `pickupLabel` and `pickupInstructions` have strict length limits.
- Do not collect symptom lists, diagnoses or clinical history.
- Create booking with `REQUESTED` status and event.

Response: `201`

```json
{
  "booking": {
    "id": "uuid",
    "status": "REQUESTED",
    "pickupLabel": "Demo pickup near city centre",
    "createdAt": "2026-12-21T12:00:00Z",
    "isDemo": true
  }
}
```

## 2. Get booking detail

`GET /api/bookings/{bookingId}`  
Roles: booking owner, assigned driver, permitted dispatcher/admin.

Return only fields permitted to the current user. Patient response may include assigned ambulance public label, status, location, route/ETA metadata and event timeline. It must not include other patients' data or unrelated fleet positions.

## 3. Recommend vehicles

`POST /api/bookings/{bookingId}/recommend`  
Role: `dispatcher`

Request:

```json
{
  "requiredCapability": "BLS",
  "serviceRadiusKm": 20
}
```

`requiredCapability` is selected/confirmed by dispatcher for the scenario; it is not inferred from patient symptoms. Allowed values in MVP: `BLS`, `ALS`, `ANY_VERIFIED`.

Response:

```json
{
  "bookingId": "uuid",
  "candidates": [
    {
      "ambulanceId": "uuid",
      "vehicleLabel": "DEMO-AMB-01",
      "category": "BLS",
      "distanceMeters": 2400,
      "etaSeconds": 540,
      "etaSource": "MOCK",
      "isSimulated": true,
      "locationUpdatedAt": "2026-12-21T12:00:00Z",
      "eligibleReasons": ["VERIFIED_PROVIDER", "AVAILABLE", "DRIVER_ON_DUTY", "FRESH_LOCATION", "CAPABILITY_MATCH"],
      "warnings": ["SIMULATED_ROUTE"]
    }
  ],
  "generatedAt": "2026-12-21T12:00:05Z"
}
```

If no candidates are eligible, return an empty array and `noEligibleVehicleReason`. Do not silently assign.

## 4. Confirm assignment

`POST /api/bookings/{bookingId}/assign`  
Role: `dispatcher`

Request:

```json
{
  "ambulanceId": "uuid",
  "dispatcherNote": "Selected recommended demo vehicle"
}
```

Server rechecks eligibility and uses one atomic database transaction. A race returns `409`. The booking moves to `ASSIGNED`, an assignment is created as `OFFERED`, the vehicle becomes unavailable for other requests, and an event is recorded.

## 5. Driver response

`POST /api/assignments/{assignmentId}/response`  
Role: linked `driver`

Request:

```json
{ "decision": "ACCEPT" }
```

Allowed decisions: `ACCEPT`, `DECLINE`. A decline requires a short reason code from an approved enum; do not accept arbitrary clinical notes. On acceptance, booking becomes `ACCEPTED`. On decline, return booking to `UNDER_REVIEW` after logging the event and release vehicle only after its state is revalidated.

## 6. Update ambulance location

`POST /api/ambulances/{ambulanceId}/location`  
Role: linked `driver` with active shift/assignment, or server-side demo simulator.

Request:

```json
{
  "lat": 18.5210,
  "lng": 73.8570,
  "accuracyMeters": 18,
  "source": "BROWSER_GPS",
  "recordedAt": "2026-12-21T12:00:10Z"
}
```

Allowed source values: `BROWSER_GPS`, `SIMULATOR`. The server must not accept a client-supplied `driverId` as proof of ownership. Reject unreasonable coordinates, out-of-order timestamps and updates from a driver who is not linked to the vehicle. Record only necessary location history.

## 7. Set availability

`POST /api/ambulances/{ambulanceId}/availability`  
Role: linked driver or admin.

Request:

```json
{ "availability": "AVAILABLE" }
```

Allowed values: `AVAILABLE`, `UNAVAILABLE`, `OUT_OF_SERVICE`. A driver cannot mark a vehicle available while it has an active assignment.

## 8. Update booking status

`POST /api/bookings/{bookingId}/status`  
Role: assigned driver for operational transitions; dispatcher for permitted overrides.

Request:

```json
{
  "status": "EN_ROUTE",
  "reasonCode": null
}
```

Allowed sequence: `ACCEPTED → EN_ROUTE → ARRIVED → TRANSPORTING → COMPLETED`. Dispatcher override requires a reason code. The server rejects invalid transitions and appends an event row.

## 9. Dispatcher overview

`GET /api/dispatch/overview`  
Role: `dispatcher` or `admin`.

Returns summary counts, active requests, authorised fleet map/list and last-update timestamps. Never return patient phone numbers unless required to dispatch and explicitly permitted by the role policy.

## 10. Idempotency, concurrency and realtime

- Create booking should support an `Idempotency-Key` header or client-generated request token to prevent double taps creating duplicate bookings.
- Assignment must be transactionally atomic.
- Location updates can be throttled and coalesced; the newest valid location is authoritative.
- Realtime events are hints. Client must fetch canonical state after reconnection.
- All successful mutations create an audit event.
