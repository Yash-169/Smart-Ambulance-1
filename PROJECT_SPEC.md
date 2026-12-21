# PROJECT_SPEC.md

# Smart Ambulance Response & Coordination Platform

**Document status:** Hackathon implementation specification — baseline draft generated at the user's request  
**Version:** 0.1  
**Date:** 21 December 2026  
**Project type:** Simulation-first, safety-conscious emergency-transport coordination prototype  
**Initial demonstration geography:** Pune, Maharashtra, India *(planning assumption; confirm if the hackathon targets another area)*

> **Important safety and scope statement**  
> This project is a hackathon prototype. It is not an emergency service, medical device, clinical decision-support system, or replacement for government emergency response. It must not be used to request real emergency assistance or to make clinical decisions. The interface must prominently instruct people in Maharashtra to call **108** for ambulance assistance or **112** for emergency response. The prototype does not connect to either dispatch system. All vehicles, operators, bookings, tracking and ETAs used in the demo must be synthetic and visibly labelled as simulated unless a provider has explicitly authorised a real test.

---

## 1. Executive summary

The Smart Ambulance Response & Coordination Platform is a multi-role web application that demonstrates how a patient or attendant could submit an ambulance request and how a participating ambulance operator could review, match, assign and monitor a suitable vehicle.

The application has four role-based experiences in one responsive Progressive Web App (PWA):

1. **Patient / attendant:** Submit a request, share or correct a pickup location, view its status, and track the assigned demo ambulance.
2. **Ambulance driver:** Set demo availability, receive an assignment, accept or decline it, share location while the app is active, and update trip status.
3. **Dispatcher:** Review requests, inspect fleet availability, receive ranked ambulance recommendations, make the final assignment, and monitor active jobs.
4. **Administrator:** Maintain demo providers, ambulances, drivers and verification status.

The core product idea is not merely “the nearest ambulance on a map”. It is **verified availability + suitable vehicle capability + current location + road travel estimate + dispatcher-controlled assignment + transparent status updates**.

The default hackathon mode uses seeded synthetic providers, vehicles, drivers, bookings and simulated movement. The architecture leaves room for a future authorised provider pilot, but government dispatch integration, clinical triage, hospital-capacity integration and unattended background GPS are not part of this MVP.

## 2. Problem context and research basis

### 2.1 Problem statement supplied for this project

> Develop a mobile application similar to Ola/Uber that lets anyone book an ambulance with one click. The app should identify the nearest available ambulance, assign it to the patient, and provide real-time tracking with estimated arrival time.

### 2.2 What the problem means in practice

An emergency-transport coordination product must address more than map pins:

- A request needs a reliable pickup location and caller contact method.
- The platform must distinguish available vehicles from offline, occupied, out-of-service or stale-location vehicles.
- Vehicle capability matters. BLS, ALS and patient-transport vehicles are not interchangeable.
- Straight-line proximity is not the same as road travel time.
- A driver must acknowledge an assignment and update its progress.
- A dispatcher needs visibility and authority to resolve exceptions.
- An ETA is an estimate, not a guarantee.
- People must not be led to believe that an unconnected prototype has notified emergency services.

### 2.3 Existing ecosystem and product positioning

Maharashtra's Public Health Department describes the Maharashtra Emergency Medical Services (MEMS) service as a 24×7, free ambulance service accessible through 108. Its published programme information describes BLS and ALS vehicles, GPS/GPRS monitoring and an Emergency Response Centre in Pune. These facts mean our project must not claim to invent ambulance GPS dispatch or replace 108.

The Government of India's **Operational Guidelines for National Ambulance Service (NAS), 2026** describe ambulance categories, GPS-enabled fleet monitoring, centralised command and dispatch, identifying the nearest appropriate ambulance, recording response stages and operational performance indicators. The product should reflect these domain realities while staying within hackathon scope.

This prototype is therefore positioned as a **coordination and operational-visibility demonstration for a hypothetical network of participating independent providers**, not as a replacement for MEMS, 108 or 112. Provider participation and integration would require explicit authorisation and operational agreements.

Sources and research limitations are documented in [`docs/RESEARCH_AND_DOMAIN_CONTEXT.md`](docs/RESEARCH_AND_DOMAIN_CONTEXT.md).

## 3. Product vision, goals and success criteria

### 3.1 Vision

Demonstrate a simple, transparent workflow that helps a patient/attendant request ambulance transport and helps a participating provider coordinate an appropriate available vehicle with dispatcher oversight.

### 3.2 MVP goals

- Make it possible to create a pickup request with GPS or manually entered location.
- Show a dispatcher a fleet view with vehicle status, capability and location freshness.
- Recommend suitable available vehicles using eligibility filters and road ETA where a routing provider is configured.
- Require a human dispatcher to confirm the final assignment.
- Let the driver acknowledge the assignment and progress through a controlled status lifecycle.
- Let the patient track the assigned demo vehicle and see when the estimate was last updated.
- Record an auditable event timeline for each booking.
- Make demo/simulated data unmistakable.
- Keep the emergency-service fallback prominent throughout the experience.

### 3.3 Success criteria for the hackathon demonstration

The MVP is successful when a judge can see one complete end-to-end scenario:

1. A patient creates a request and the request appears on the dispatcher dashboard.
2. The system filters out offline, occupied, unverified or stale-location vehicles.
3. The system ranks the remaining suitable candidates and explains why the first candidate is recommended.
4. The dispatcher confirms an assignment.
5. The driver accepts and moves through the trip statuses.
6. A simulated or authorised foreground GPS location update moves the ambulance marker on the patient's map.
7. The patient sees current status, a route/ETA with its source clearly labelled, and a timestamp for the last update.
8. The booking event timeline shows all state changes.
9. The no-vehicle / stale-data failure path is demonstrable and does not falsely promise service.

No real-world response-time improvement, lives saved, emergency-service integration or operational availability may be claimed based solely on this prototype.

## 4. Confirmed facts, assumptions and open decisions

### 4.1 Confirmed by supplied materials or project prompt

- The supplied problem statement calls for one-click ambulance request, nearest available vehicle identification, assignment, live tracking and ETA.
- The Universal Hackathon AI Workflow requires interactive planning, explicit assumptions, a realistic MVP, an exact selected project tree, and no coding until implementation is authorised.
- The Universal Skeleton Catalogue is a menu, not a mandatory template; only necessary modules should be selected.
- The user has now requested generation of the documentation package before every planning decision was discussed. Therefore this document is a **best-effort baseline**, not a record of unanimous approval for every technical choice.

### 4.2 Planning assumptions used to make this specification implementable

| ID | Assumption | Treatment |
|---|---|---|
| A-01 | Hackathon demo uses Pune, Maharashtra sample geography. | Replace if the team chooses another geography. |
| A-02 | No confirmed ambulance operator, hospital or government integration is available yet. | Use synthetic demo fleet and clearly labelled simulation. |
| A-03 | Team needs a fast, single-codebase build. | Use one responsive Next.js PWA, not separate native apps. |
| A-04 | Team can use TypeScript/React and create managed Supabase and map-provider projects. | Revisit if team skills or event rules differ. |
| A-05 | Initial demo is small (roughly 5–20 synthetic ambulances and a few concurrent bookings). | Keep matching logic simple; add spatial scaling later. |
| A-06 | No payment collection is required for the problem-statement MVP. | Exclude payment and fare settlement. |
| A-07 | The prototype must not collect clinical history or perform symptom triage. | Dispatcher handles suitability outside the app using authorised procedures. |
| A-08 | Browser location can be used while the driver app is open and permission is granted. | Background tracking is not guaranteed by a browser PWA. |

### 4.3 Open decisions to review before a real pilot

- Whether the target is independent private ambulance providers, a hospital fleet, a college demonstration fleet, or another authorised partner.
- Whether any provider will supply a test vehicle, driver and written permission for a controlled demonstration.
- Whether Google Maps Platform keys and a billing-enabled project are available; otherwise use mock routes and simulated ETAs in demo mode.
- Whether the hackathon requires a native Android app rather than a responsive PWA.
- Whether the actual target city should remain Pune.
- Whether the judging rubric requires AI, hardware, IoT, or a particular cloud provider. None has been assumed.
- Whether any real pilot has an approved data-retention policy, privacy notice, incident process, service agreement and qualified operational oversight.

## 5. Target users and roles

### 5.1 Patient / attendant

A person seeking transport for themselves or another person. The person needs to enter or confirm a pickup location and contact information. The app must not ask them to diagnose the patient or select a medical level of care.

### 5.2 Ambulance driver / crew account

An authorised demo account representing a vehicle and its current assignment. The driver can only access their own vehicle's tasks and may only send location/status updates for an active assignment.

### 5.3 Dispatcher

A trained or demo-authorised operator who reviews requests, inspects vehicle data, receives system recommendations and confirms or changes assignments. The dispatcher remains responsible for operational decisions in any future authorised deployment.

### 5.4 Administrator / provider manager

A trusted account that registers providers, vehicles and driver accounts and sets provider/vehicle verification state. In MVP, this can be a seeded admin account.

## 6. User journeys

### 6.1 Patient request and tracking

1. The user opens the app and sees a persistent prototype warning and emergency-number fallback.
2. The user chooses “Request demo ambulance”.
3. The browser requests location permission. If denied or unavailable, the user can enter an address/landmark and adjust the map pin.
4. The user confirms a contact number and optional pickup instructions. Do not ask for diagnosis, detailed medical history or treatment preferences.
5. The user reviews the location and submits the request.
6. The app displays a request reference and “Waiting for dispatcher review”.
7. When assigned, the app shows the vehicle category, demo provider name, current status, route and ETA source/last-updated time.
8. The patient can cancel before the driver is en route. After dispatch, cancellation is handled by the dispatcher in the demo.
9. The app displays completion or an unfulfilled outcome without suggesting that public emergency services were contacted.

### 6.2 Driver journey

1. Driver signs in with a seeded or authorised account.
2. Driver sees their assigned vehicle and availability state.
3. Driver marks available only when the demo vehicle is ready for assignment.
4. When an assignment is offered, the driver accepts or declines.
5. On acceptance, driver can update status: en route to pickup, arrived, transporting, completed.
6. While the driver screen is open and location permission is granted, the app sends periodic location updates.
7. Driver can mark the vehicle unavailable after completing the job or when it is out of service.

### 6.3 Dispatcher journey

1. Dispatcher signs in and opens the operational dashboard.
2. Dashboard shows incoming requests, active assignments and demo fleet markers.
3. Dispatcher opens a request and verifies the pickup pin/details.
4. Dispatcher selects or confirms the required vehicle capability based on the demo scenario; the app does not infer clinical need.
5. Matching service returns a short candidate list with eligibility reasons, location freshness, distance and road ETA where available.
6. Dispatcher chooses “Assign recommended vehicle” or manually selects another eligible vehicle.
7. The selected driver receives the assignment; if declined or not acknowledged within a configurable timeout, dispatcher can select another vehicle.
8. Dispatcher monitors the job and can cancel/reassign with a recorded reason.
9. Dashboard metrics show request, dispatch, arrival and trip timestamps.

### 6.4 Administrator journey

1. Admin creates or activates a demo provider.
2. Admin adds ambulance and driver profiles and sets vehicle capability.
3. Admin marks provider and vehicle as verified for demo purposes.
4. Admin can deactivate a driver, vehicle or provider; deactivated resources must not be recommended.

## 7. Functional requirements

Priority meanings: **MUST** = required for MVP; **SHOULD** = implement if time allows; **LATER** = future scope.

### 7.1 Patient experience

| ID | Priority | Requirement |
|---|---|---|
| P-01 | MUST | Display a persistent “Prototype only — not an emergency service” banner. |
| P-02 | MUST | Display direct emergency fallback actions for Maharashtra 108 and 112. |
| P-03 | MUST | Request and capture pickup location through browser geolocation with explicit permission. |
| P-04 | MUST | Allow manual location search/landmark entry and map-pin correction. |
| P-05 | MUST | Create a request with pickup coordinates, a contact method and optional short pickup instruction. |
| P-06 | MUST | Show request reference, booking status and status timeline. |
| P-07 | MUST | Show tracking only for the ambulance assigned to that booking. |
| P-08 | MUST | Display ETA as an estimate, with provider/simulation label and last-updated timestamp. |
| P-09 | SHOULD | Allow patient cancellation before the vehicle enters the en-route state. |
| P-10 | LATER | Multi-language voice assistance and accessibility enhancements beyond baseline WCAG checks. |

### 7.2 Driver experience

| ID | Priority | Requirement |
|---|---|---|
| D-01 | MUST | Authenticate a driver account and associate it with one active vehicle. |
| D-02 | MUST | Show only the driver's own assignments. |
| D-03 | MUST | Allow available / unavailable updates with server-side validation. |
| D-04 | MUST | Allow accept / decline on an offered assignment. |
| D-05 | MUST | Allow valid status transitions only. |
| D-06 | MUST | Share location only while an active shift/assignment is enabled and permission is granted. |
| D-07 | MUST | Show whether the app is in simulated location mode or browser GPS mode. |
| D-08 | SHOULD | Provide a visible “location permission lost / location stale” indicator. |
| D-09 | LATER | Native Android background location, offline queueing and navigation SDK. |

### 7.3 Dispatcher experience

| ID | Priority | Requirement |
|---|---|---|
| X-01 | MUST | Show requests grouped by status and creation time. |
| X-02 | MUST | Show verified demo fleet and availability state on a map/list. |
| X-03 | MUST | Exclude offline, occupied, unverified and stale-location vehicles from eligible recommendations. |
| X-04 | MUST | Filter candidate vehicles by capability selected/confirmed by an authorised dispatcher. |
| X-05 | MUST | Rank eligible candidates by route ETA when routing is available; otherwise clearly state ETA unavailable or simulated. |
| X-06 | MUST | Require dispatcher confirmation before assignment. |
| X-07 | MUST | Prevent double assignment of one vehicle or one request. |
| X-08 | MUST | Allow decline handling, cancellation and reassignment with a reason. |
| X-09 | MUST | View event history and timestamp metrics. |
| X-10 | SHOULD | Export synthetic demonstration metrics as CSV. |

### 7.4 Administrator experience

| ID | Priority | Requirement |
|---|---|---|
| A-01 | MUST | Manage provider and vehicle demo records. |
| A-02 | MUST | Set provider verification state and vehicle operational status. |
| A-03 | MUST | Associate driver account with a provider and vehicle. |
| A-04 | SHOULD | View audit events for provider and vehicle changes. |

### 7.5 Platform/backend requirements

| ID | Priority | Requirement |
|---|---|---|
| B-01 | MUST | Authenticate users and enforce patient/driver/dispatcher/admin permissions. |
| B-02 | MUST | Persist bookings, assignments, fleet status and status events. |
| B-03 | MUST | Use server-side validation for all state-changing operations. |
| B-04 | MUST | Broadcast allowed booking and location updates in real time. |
| B-05 | MUST | Maintain an auditable event record for every booking transition. |
| B-06 | MUST | Use an atomic assignment operation to avoid race conditions. |
| B-07 | MUST | Provide a demo data seed and a repeatable reset process. |
| B-08 | SHOULD | Add request rate limits and basic operational logs. |

## 8. Non-functional requirements

### 8.1 Safety and reliability

- The app must never claim that a real emergency service has been contacted.
- No live dispatch should be enabled by configuration alone. A future pilot requires explicit partner authorisation and a documented go-live review.
- The system must fail visibly when no suitable ambulance exists, data is stale, location permission is unavailable or routing fails.
- The system must not display a fabricated real-world ETA. A simulated ETA must say “SIMULATED”.
- A route estimate is not a guarantee of arrival.
- Dispatcher confirmation is required in the MVP.

### 8.2 Privacy and security

- Collect only information needed to create and manage the demo request.
- Do not collect medical diagnosis, symptom history, medication, insurance or identity documents.
- Do not expose a patient's pickup location or phone number to unrelated users.
- Only the assigned patient and permitted dispatchers may see an ambulance's live location for an active job.
- Enforce Supabase Row Level Security on exposed tables and verify role permissions on the server.
- Keep service-role credentials and routing secrets server-side.
- Use synthetic records in the hackathon demo.

### 8.3 Usability and accessibility

- Mobile-first responsive layout for patient and driver views; larger-screen dashboard for dispatch/admin.
- Large touch targets and plain-language labels.
- Do not use colour alone to indicate status.
- Keyboard-accessible controls, visible focus, sufficient contrast and meaningful map/list alternatives.
- Keep emergency fallback visible and easy to understand.

### 8.4 Performance targets for the prototype

These are engineering targets for a controlled demo, not emergency-service SLAs:

- Initial interactive screen should load within approximately 3 seconds on the team's test network.
- Booking creation should return a visible result within approximately 2 seconds under seeded demo load.
- Realtime status/location updates should normally appear within 5 seconds during a controlled demo.
- Dispatcher dashboard should support the seeded fleet and a small number of concurrent demo requests without visible lag.

### 8.5 Compatibility

- Latest stable Chrome on Android and desktop is the primary target.
- Latest stable Safari/iOS and Firefox should receive best-effort testing.
- HTTPS is required for browser geolocation outside localhost.

## 9. Product boundaries: MVP, later and out of scope

### 9.1 MVP

- One responsive PWA with four role views.
- Patient request with GPS/manual location.
- Synthetic provider/ambulance/driver records.
- Driver availability and assignment acknowledgement.
- Dispatcher dashboard and manual confirmation.
- Candidate filtering and ranked recommendation.
- Map display, simulated tracking and labelled ETA; real route calls only when a valid provider key is configured.
- Realtime state updates.
- Event timeline and basic operational metrics.
- Authentication, role checks and RLS.
- Emergency fallback banner and 108/112 call actions.

### 9.2 Later enhancements (subject to partner and safety review)

- Native Android driver app for reliable background tracking.
- Multiple approved private ambulance operators and provider onboarding workflow.
- Multilingual UI and assisted request creation.
- Approved hospital/facility directory and readiness data.
- Provider analytics and geographic coverage analysis.
- Notification integrations (SMS/push) with consent and provider accounts.
- Offline resilience and dispatch contingency workflows.
- Authorised integrations with public emergency or hospital systems, only through documented APIs and agreements.

### 9.3 Out of scope for this hackathon MVP

- AI symptom triage, diagnosis, treatment recommendations or emergency prioritisation.
- Automated clinical decisions or automatic assignment without dispatcher approval.
- Claims of access to MEMS, 108, 112 or government fleet GPS feeds.
- Real emergency dispatch or public launch.
- Live hospital bed/ICU/OT/blood availability without verified sources and agreements.
- Payments, fares, insurance claims or provider settlement.
- Voice/telephony call centre, speech-to-text or automated medical assistant.
- Predictive ambulance placement or AI hotspot forecasting.
- Fleet routing optimisation for large-scale operations.
- Separate native Android/iOS applications in the first MVP.

## 10. Technology stack and rationale

| Layer | Selected baseline | Reason |
|---|---|---|
| Application | Next.js App Router + React + TypeScript | One codebase for patient, driver, dispatcher, admin and server route handlers. |
| UI styling | Tailwind CSS | Fast responsive UI and consistent styling. |
| Validation | Zod | Shared request and response validation. |
| Forms | React Hook Form + Zod resolver (optional if needed) | Predictable form validation without overbuilding. |
| Backend/API | Next.js Route Handlers and server-only service modules | Avoid separate backend deployment for a small hackathon MVP. |
| Auth/database | Supabase Auth + PostgreSQL | Managed authentication and relational persistence. |
| Realtime | Supabase Realtime | Booking status, assignment and authorised location updates. |
| Data security | PostgreSQL Row Level Security + server-side authorisation | Restrict patient, driver, dispatcher and admin data access. |
| Maps | Google Maps JavaScript API | One map provider for the initial implementation. |
| Road routing/ETA | Google Maps Routes API through a server-side adapter | Road-based travel estimate when configured. |
| Demo fallback | Mock routing and deterministic simulated movement | Makes the demo repeatable without live provider integration. |
| Testing | Vitest + Playwright | Unit tests for matching/state logic and browser-level workflow tests. |
| Hosting | Vercel for app; Supabase managed project | Low-ops deployment suitable for a prototype. |
| Package manager | pnpm | Reproducible dependency management. |

### Map provider and cost decision

Use Google Maps Platform consistently for map rendering and road-route results in the configured live-map mode. Do not mix route geometries from one provider with another provider's map unless the relevant terms expressly permit it. Google documents usage-based billing and India-specific pricing; the team must verify current terms, quotas and billing before enabling live routing. Keep a `mock` mode so the MVP can be demonstrated without a paid or production API dependency. Never commit keys.

### Why not separate native apps now?

A PWA is faster to build and demo on multiple phones and a laptop. However, browser geolocation generally depends on permission, HTTPS and the page remaining active; reliable background driver tracking is not promised. A native Android application is a later requirement if a real provider pilot needs continuous background location.

## 11. System architecture

### 11.1 Logical components

- **Next.js PWA:** UI for the four roles.
- **Next.js Route Handlers:** authenticated API boundary.
- **Server service layer:** booking lifecycle, matching, assignment, route provider, notification/event handling.
- **Supabase Auth:** identity and session management.
- **Supabase PostgreSQL:** core entities and audit events.
- **Supabase Realtime:** permitted booking and active assignment updates.
- **Google Maps adapter:** map display and road-route estimate.
- **Mock adapters:** synthetic fleet location and route/ETA for repeatable demo mode.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

### 11.2 Architecture principles

- Keep business rules in server-side services, not only in the browser.
- Keep provider-specific routing behind an adapter interface.
- Keep demo/simulated data visibly distinct from live inputs.
- Make booking and assignment transitions auditable.
- Use atomic database operations for assignment.
- Enforce permissions in both the server and database policies.
- Avoid a microservice architecture for the hackathon scale.

## 12. Core data model

Main entities:

- `profiles`
- `providers`
- `ambulances`
- `driver_vehicle_links` (or a single vehicle reference in the MVP)
- `bookings`
- `assignments`
- `ambulance_locations`
- `booking_events`
- `notifications` (optional; in-app status may use realtime without a separate table)

The full schema, constraints and indexes are in [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md).

## 13. Matching and assignment design

### 13.1 Candidate eligibility

A vehicle is eligible only if all required conditions are true:

1. Provider is verified and active.
2. Vehicle is active and marked available.
3. An authorised driver is on duty and linked to that vehicle.
4. Vehicle is not assigned to another active booking.
5. Most recent location update is newer than the configured stale threshold (initial demo default: 90 seconds).
6. Vehicle category/capability satisfies the capability requirement selected by the dispatcher for the scenario.
7. Candidate is within the demo service radius (initial default: 20 km; configurable for test data).

These are software eligibility rules, not clinical triage rules. The app must not infer ALS/BLS from patient text or symptoms.

### 13.2 Candidate ranking

1. Filter by eligibility.
2. Use geospatial distance as a low-cost pre-filter.
3. Request road travel estimates for a small number of shortlisted candidates (for example, the five closest eligible vehicles).
4. Rank by estimated road travel duration, then use location freshness and straight-line distance as tie-breakers.
5. Return the reason for inclusion and any warnings.
6. Dispatcher reviews and confirms the assignment.

If live routing is unavailable, do not display a made-up road ETA. In simulation mode, display only a clearly labelled simulated route/ETA. In non-simulation mode, show “ETA unavailable” until a valid routing response is returned.

### 13.3 Atomic assignment

The final assignment must be performed by a server-side database transaction/RPC that:

- verifies the booking is still assignable;
- verifies the selected vehicle is still eligible and unassigned;
- locks or otherwise serialises conflicting assignment attempts;
- creates one assignment record;
- marks the vehicle unavailable/assigned;
- updates booking status;
- writes a booking event;
- returns the result.

A unique constraint or equivalent database rule must prevent two active assignments from using the same vehicle.

### 13.4 Assignment acknowledgement and timeout

- Assignment begins as `OFFERED`.
- Driver can `ACCEPT` or `DECLINE`.
- A configurable acknowledgement timeout is used only in the demo and should be visible to dispatcher.
- On decline/timeout, assignment becomes declined/expired, the vehicle becomes eligible only after its availability is rechecked, and the booking returns to dispatcher review.
- No automatic reassignment is performed without dispatcher confirmation in the MVP.

See [`docs/TECHNICAL_DECISIONS.md`](docs/TECHNICAL_DECISIONS.md).

## 14. Booking state machine

Booking statuses:

`REQUESTED → UNDER_REVIEW → ASSIGNED → ACCEPTED → EN_ROUTE → ARRIVED → TRANSPORTING → COMPLETED`

Alternative terminal states: `CANCELLED`, `UNFULFILLED`.

Rules:

- `REQUESTED` can move to `UNDER_REVIEW`, `CANCELLED` or `UNFULFILLED`.
- `UNDER_REVIEW` can move to `ASSIGNED`, `CANCELLED` or `UNFULFILLED`.
- `ASSIGNED` becomes `ACCEPTED` only after driver acceptance. Decline/expiry returns the booking to `UNDER_REVIEW` after event logging.
- `ACCEPTED → EN_ROUTE → ARRIVED → TRANSPORTING → COMPLETED` is the normal driver flow.
- Cancellation after `EN_ROUTE` requires dispatcher action and a recorded reason.
- Invalid transitions must be rejected by the server.
- Every accepted transition creates an immutable event record.

The driver-facing labels should use plain language; internal enum values remain stable API values.

## 15. Real-time tracking and ETA

### 15.1 Tracking mode

- **Demo mode:** use a deterministic simulator that moves synthetic vehicles along seeded route points. The UI must show “SIMULATED LOCATION”.
- **Browser GPS mode:** with consent and app foregrounded, use browser geolocation watch/update and post throttled updates for the active assigned vehicle.
- Do not claim continuous background tracking from a PWA.

### 15.2 Update policy

Initial demo settings:

- Driver location upload: every 5–10 seconds while active, or after meaningful movement, whichever is appropriate for the simulator.
- Stale threshold: 90 seconds.
- Stop location upload when driver marks unavailable, assignment completes or permission is revoked.
- Keep the threshold configurable.

Production values must be reviewed for battery consumption, network reliability, worker safety, privacy and provider operating procedures.

### 15.3 ETA rules

- Road ETA is provided only by a configured routing provider.
- Store `eta_seconds`, `route_distance_meters`, `eta_source`, `eta_updated_at` and `is_simulated`.
- Refresh when a material location change occurs or after a configurable time interval; do not call routing on every GPS ping.
- If routing fails, retain the last estimate only with its age visible, or switch to “ETA unavailable”.
- Never show an ETA as guaranteed.

## 16. API design

The detailed endpoint contracts are in [`docs/API_SPECIFICATION.md`](docs/API_SPECIFICATION.md). Required API groups:

- `POST /api/bookings`
- `GET /api/bookings/[bookingId]`
- `POST /api/bookings/[bookingId]/recommend`
- `POST /api/bookings/[bookingId]/assign`
- `POST /api/assignments/[assignmentId]/response`
- `POST /api/ambulances/[ambulanceId]/location`
- `POST /api/ambulances/[ambulanceId]/availability`
- `POST /api/bookings/[bookingId]/status`
- `GET /api/dispatch/overview`

All writes require authentication, role checks, schema validation and event logging. Do not expose Supabase service credentials to the client.

## 17. Security, privacy and emergency safeguards

See [`docs/SECURITY.md`](docs/SECURITY.md). Minimum controls:

- Supabase RLS enabled for all exposed tables.
- Server-side permission checks for every mutation.
- Patient may read only their own bookings and the assigned vehicle's location for an active booking.
- Driver may read only their linked vehicle and own assignments.
- Dispatcher may read the operational data for the configured demo provider/region.
- Admin functions restricted to admin role.
- Location data visible only to the booking participants who need it.
- No public fleet-location endpoint.
- No detailed patient health data collected.
- No real patient data in development/demo.
- Audit events for assignments, cancellations, status changes and admin edits.
- Secrets in environment variables; service key server-side only.
- Clear emergency fallback to 108/112 and persistent “prototype only” warning.

## 18. Error handling and exceptional workflows

| Condition | Required behaviour |
|---|---|
| GPS permission denied | Offer manual location entry; do not invent a location. |
| GPS unavailable or inaccurate | Show accuracy/status and ask the user to confirm or adjust the pin. |
| No eligible ambulance | Mark request for dispatcher review/unfulfilled; show clear failure and emergency fallback. |
| Stale ambulance location | Exclude from recommendations and show stale indicator to dispatcher. |
| Route service unavailable | Show “ETA unavailable” or a labelled simulated estimate; never fabricate a live ETA. |
| Driver declines | Log decline; return booking to dispatcher review. |
| Driver does not acknowledge | Mark offer expired and notify dispatcher; no silent auto-dispatch. |
| Vehicle becomes unavailable | Block assignment and refresh recommendations. |
| Duplicate request submission | Use idempotency key or duplicate-submit protection. |
| Concurrent dispatch attempts | Atomic database assignment prevents double booking. |
| Realtime connection lost | Show connection warning and last-updated timestamp; retry and refresh through API. |
| Patient cancels after dispatch | Dispatcher handles cancellation; retain audit record. |
| Browser tab/background suspends GPS | Show tracking paused/stale; do not imply continuous location. |
| Unauthorized access | Return 401/403 and log security-relevant event without leaking data. |

## 19. Testing strategy and acceptance criteria

See [`docs/TESTING.md`](docs/TESTING.md). Core tests:

- Unit tests for candidate filtering, ranking, state transitions and stale-location checks.
- Integration tests for atomic assignment and RLS permissions.
- End-to-end patient → dispatcher → driver → tracking flow.
- Negative tests for no eligible ambulance, route-provider failure, driver decline, stale GPS, duplicate assignment and cancellation.
- Security tests for patient-to-patient and driver-to-other-driver data isolation.
- Manual usability test on Android Chrome and desktop Chrome.

### MVP acceptance checklist

- [ ] Persistent prototype disclaimer and 108/112 fallback are visible.
- [ ] Patient can create request with GPS or manual location.
- [ ] Request appears on dispatcher dashboard in realtime or after refresh fallback.
- [ ] Ineligible/stale/unverified vehicles are excluded.
- [ ] Candidate results explain eligibility and ranking.
- [ ] Dispatcher confirms assignment.
- [ ] Driver can accept/decline.
- [ ] Duplicate assignments are impossible in tested race condition.
- [ ] Driver can update status in valid order only.
- [ ] Patient sees only their assigned vehicle location.
- [ ] Location/ETA is explicitly marked simulated when applicable.
- [ ] Events and timestamps are saved.
- [ ] No-service and routing-failure paths are demonstrated.
- [ ] No secret value is committed.

## 20. Deployment plan

- Create a Supabase project for development/demo.
- Apply migrations and seed only synthetic demo data.
- Configure Supabase Auth callback URLs.
- Configure Google Maps keys only if live map/routing mode is enabled; restrict browser key by allowed domains and API scope, and keep server routing key private.
- Deploy Next.js app to Vercel or the team's approved host.
- Use HTTPS for geolocation.
- Configure environment variables in hosting dashboard.
- Run smoke tests after deployment.
- Keep demo accounts and sample credentials out of public documentation; share them privately with the team/judges only as needed.
- No production release or real emergency use is permitted under this specification.

Detailed instructions: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## 21. Environment variable names

Only names and safe placeholders belong in `.env.example`; never commit real values.

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
GOOGLE_MAPS_ROUTES_API_KEY=
ROUTES_PROVIDER=mock
DEMO_MODE=true
LOCATION_STALE_SECONDS=90
ASSIGNMENT_ACK_TIMEOUT_SECONDS=60
DEMO_SERVICE_RADIUS_KM=20
```

`SUPABASE_SERVICE_ROLE_KEY` and `GOOGLE_MAPS_ROUTES_API_KEY` are server-only. Never prefix them with `NEXT_PUBLIC_`.

## 22. Setup instructions

1. Install a current Node.js LTS release and pnpm.
2. Clone the repository and install dependencies with `pnpm install`.
3. Create a Supabase project and copy its URL and anon key into local `.env.local`.
4. Keep `DEMO_MODE=true` and `ROUTES_PROVIDER=mock` for the first run.
5. Apply Supabase migrations and load the synthetic seed data.
6. Run `pnpm dev` and open the local URL.
7. Sign in using the team's privately shared demo accounts or create users and assign roles through the admin seed process.
8. Run `pnpm test`, `pnpm test:e2e` and `pnpm lint` before demo.

See [`docs/SETUP.md`](docs/SETUP.md) for the fuller setup workflow.

## 23. Roadmap / implementation sequence

1. **Foundation:** repository, Next.js setup, Supabase connection, environment validation, role model and base UI.
2. **Data and auth:** migrations, RLS, seed data and role-specific routing.
3. **Patient request:** location capture/manual correction, request form, creation API and request status.
4. **Fleet and driver:** fleet records, driver assignment, availability, accept/decline and status transitions.
5. **Dispatcher:** request queue, map, candidate filtering, recommendation and atomic assignment.
6. **Tracking:** realtime location subscription, simulation mode and route/ETA provider adapter.
7. **Quality:** error handling, audit timeline, security tests, accessibility and responsive polish.
8. **Demo/deploy:** seed/reset script, deployed staging build, rehearsal and known-limitations slide.

Detailed checklist: [`planning/IMPLEMENTATION_PLAN.md`](planning/IMPLEMENTATION_PLAN.md).

## 24. Risks and assumptions

Primary risks are no real provider access, misleading claims about availability/ETA, stale or denied GPS, web background tracking limitations, privacy exposure, routing API cost/terms, insufficient team time and over-scoping. The mitigations and decision owners are in [`planning/RISKS_AND_ASSUMPTIONS.md`](planning/RISKS_AND_ASSUMPTIONS.md).

## 25. Selected and excluded Universal Skeleton Catalogue modules

The skeleton catalogue is a menu. The project must only implement the following selected structure.

### 25.1 Selected modules and purpose

| Catalogue area | Selection | Why it is needed |
|---|---|---|
| Root files | `README.md`, `PROJECT_SPEC.md`, `.env.example`, `.gitignore`, `.editorconfig`, `package.json`, framework/test config | Setup, source control, environment and application operation. |
| Documentation | Architecture, API, database, security, setup, deployment, testing, technical decisions, research context | The application has multiple roles, realtime data, external map integration and sensitive location access. |
| Planning | Product requirements, user journeys, risks/assumptions, demo script, implementation plan | Prevents scope drift and supports judging/demo. |
| Frontend | Next.js `src/app`, components, features, hooks, services, state, styles, types | All four role interfaces are web/PWA experiences. |
| Backend/API | Next.js Route Handlers and server-side modules under `src/lib/server` | Server-side permissions, matching, assignment and integrations. A separate backend deployment is unnecessary for MVP. |
| Database/storage | Supabase migrations and synthetic seed data | Relational entities, status history and constraints. No file upload storage needed. |
| Integrations | Google Maps adapter and Supabase client modules | Map/routing and realtime integration. Provider code stays isolated. |
| Security | Role/permission helpers, RLS SQL, threat model | The app handles precise pickup and vehicle locations. |
| Testing | Unit, integration, E2E and fixtures | Assignment correctness, access control and demo reliability. |
| Infrastructure/deployment | Vercel/Supabase setup and environment configuration | Host the MVP with minimal infrastructure. |
| Assets/design | Only app icons and basic design tokens if needed | PWA and visual consistency. |

### 25.2 Excluded modules and reasons

| Catalogue area | Decision | Reason |
|---|---|---|
| Native `mobile/` module | Excluded from MVP | One PWA serves the demo; native app is a future option for background location. |
| AI/ML | Excluded | No validated medical or dispatch prediction requirement; deterministic eligibility and ranking is safer and easier to test. |
| Voice/telephony | Excluded | No call-centre integration in MVP. Emergency fallback is a direct phone action only. |
| Hardware/IoT/edge | Excluded | No physical device integration is supplied. Browser GPS/simulator is enough for demo. |
| Automation/queue workers | Excluded | No scheduled/background processing required for the small MVP. |
| Payments | Excluded | Fare collection is not needed to prove the core booking/dispatch workflow. |
| Analytics platform | Limited | Basic operational timestamps and counts are enough; no separate dashboard service. |
| Kubernetes/Terraform/Docker | Excluded | Overengineering for a small hosted hackathon PWA. |
| Separate microservice backend | Excluded | Next.js Route Handlers plus Supabase meet initial scope. |
| Data science notebooks/datasets | Excluded | Synthetic test data only; no model training. |

### 25.3 Exact proposed project tree

```text
smart-ambulance-response/
├── README.md
├── PROJECT_SPEC.md
├── .env.example
├── .gitignore
├── .editorconfig
├── package.json
├── pnpm-lock.yaml                 # generated by pnpm install; commit it
├── next.config.ts
├── tsconfig.json
├── postcss.config.mjs
├── eslint.config.mjs
├── playwright.config.ts
├── vitest.config.ts
├── public/
│   ├── icons/
│   └── images/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── (patient)/
│   │   │   ├── request/page.tsx
│   │   │   └── booking/[bookingId]/page.tsx
│   │   ├── (driver)/driver/page.tsx
│   │   ├── (dispatcher)/dispatcher/page.tsx
│   │   ├── (admin)/admin/page.tsx
│   │   └── api/
│   │       ├── bookings/route.ts
│   │       ├── bookings/[bookingId]/route.ts
│   │       ├── bookings/[bookingId]/recommend/route.ts
│   │       ├── bookings/[bookingId]/assign/route.ts
│   │       ├── assignments/[assignmentId]/response/route.ts
│   │       ├── ambulances/[ambulanceId]/location/route.ts
│   │       ├── ambulances/[ambulanceId]/availability/route.ts
│   │       ├── bookings/[bookingId]/status/route.ts
│   │       └── dispatch/overview/route.ts
│   ├── components/
│   │   ├── ui/
│   │   ├── map/
│   │   ├── EmergencyFallbackBanner.tsx
│   │   ├── LocationPicker.tsx
│   │   ├── BookingTimeline.tsx
│   │   └── StatusBadge.tsx
│   ├── features/
│   │   ├── patient/
│   │   ├── driver/
│   │   ├── dispatcher/
│   │   └── admin/
│   ├── hooks/
│   ├── lib/
│   │   ├── supabase/client.ts
│   │   ├── supabase/server.ts
│   │   ├── auth/permissions.ts
│   │   ├── validation/
│   │   ├── server/bookings/
│   │   ├── server/assignments/
│   │   ├── server/matching/
│   │   ├── server/locations/
│   │   ├── maps/provider.ts
│   │   ├── maps/google-routes.ts
│   │   ├── maps/mock-routes.ts
│   │   └── utils/
│   └── types/
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   └── seed.sql
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   └── fixtures/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API_SPECIFICATION.md
│   ├── DATABASE_SCHEMA.md
│   ├── SECURITY.md
│   ├── SETUP.md
│   ├── DEPLOYMENT.md
│   ├── TESTING.md
│   ├── TECHNICAL_DECISIONS.md
│   └── RESEARCH_AND_DOMAIN_CONTEXT.md
└── planning/
    ├── PRODUCT_REQUIREMENTS.md
    ├── USER_JOURNEYS.md
    ├── RISKS_AND_ASSUMPTIONS.md
    ├── DEMO_SCRIPT.md
    └── IMPLEMENTATION_PLAN.md
```

Do not create empty folders or every possible catalogue module. The implementation agent should create only files required by the approved MVP and actual framework conventions.

## 26. Final handoff instructions for the coding agent

Before coding:

1. Read `PROJECT_SPEC.md` and every linked supporting document.
2. Inspect the existing workspace and report any conflict or missing critical decision.
3. Confirm the team has accepted the PWA, Supabase, map-provider and demo-mode choices.
4. Present an implementation plan before changing files.
5. Do not use real ambulance/patient data or attempt to connect to 108/112.
6. Do not implement symptom triage or medical advice.
7. Keep the simulator visibly labelled and deterministic for judging.
8. Keep secrets in environment variables and use safe placeholders in `.env.example`.
9. Test permission boundaries and assignment races, not only the happy path.
10. Report features completed, mocks, limitations, tests actually run and exact setup commands.

**This specification is the baseline generated on request. Revisit the open decisions in Section 4 before treating it as a final production design.**
