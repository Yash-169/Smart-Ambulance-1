# Security, Privacy and Safety

## 1. Security posture

The application handles exact pickup coordinates, user contact details and vehicle movements. Treat these as sensitive operational data even though the hackathon dataset is synthetic.

## 2. Identity and roles

Roles: `PATIENT`, `DRIVER`, `DISPATCHER`, `ADMIN`.

- Authenticate with Supabase Auth.
- Provision driver/dispatcher/admin roles through trusted admin processes or server-controlled metadata.
- Never trust a `role`, `userId`, `driverId`, `providerId` or `dispatcherId` supplied by a browser request.
- Check permission in server code and enforce data visibility through PostgreSQL RLS.
- Do not allow a normal user to update their own role.

## 3. RLS requirements

Enable RLS on all exposed tables. Create least-privilege policies and explicitly revoke grants that are not required. Test both allowed and denied cases.

### Patient

- Read own profile's safe fields.
- Create booking as self.
- Read own bookings and event timeline.
- Read live location only for the ambulance currently assigned to that patient's active booking.
- Never list or query the whole fleet.

### Driver

- Read own driver/vehicle link.
- Read only own offered/active assignments.
- Update availability/location/status only for their linked vehicle and valid active assignment.
- Never read patient bookings unrelated to their assignment.

### Dispatcher

- Read permitted demo provider's requests, fleet and location data.
- Assign or reassign using server-side transactional endpoint only.
- Do not receive unrelated patient contact data by default.

### Admin

- Manage provider/vehicle/driver associations.
- Role changes and verification changes must be audited.

## 4. Location privacy

- Ask for explicit browser location permission.
- Explain why pickup location is needed before requesting it.
- Allow manual location correction.
- Share driver location only during an active shift/assignment.
- Stop location updates when assignment finishes or driver becomes unavailable.
- Show only the assigned ambulance to the patient.
- Record timestamps and accuracy; do not imply a stale point is live.
- Keep movement history only for the minimum period required by the demo and approved operating policy.
- Do not use demo data to track real people.

## 5. Data minimisation

Collect only:
- booking owner ID;
- pickup coordinates and human-readable label;
- contact phone for the booking;
- short pickup/access instruction;
- booking/assignment states and required audit timestamps.

Do not collect in this MVP:
- symptom/diagnosis questionnaire;
- medication or medical history;
- identity documents;
- insurance details;
- payment card or UPI credentials;
- unrelated personal contacts.

If a future authorised deployment needs health information, pause implementation until the data purpose, lawful basis, consent/notice, access roles, retention, security and professional oversight have been reviewed by qualified stakeholders.

## 6. Secrets and integrations

- `SUPABASE_SERVICE_ROLE_KEY` must be server-only.
- `GOOGLE_MAPS_ROUTES_API_KEY` must be server-only.
- Browser map API key may be public by design but must be restricted by allowed website origins and APIs.
- Never paste keys into source files, commits, screenshots or public presentations.
- Use `.env.example` with empty values only.
- Rotate any key accidentally exposed.

## 7. Input and API protection

- Validate all request bodies with Zod.
- Limit input lengths and numeric ranges.
- Rate-limit booking creation and location update endpoints.
- Use idempotency for booking creation.
- Prevent cross-site request forgery according to the chosen session/auth approach.
- Avoid logging contact phone or precise coordinates in general application logs.
- Return generic errors to clients; retain detailed diagnostic data server-side without secrets.

## 8. Assignment integrity

- Assignment is dispatcher-confirmed.
- Database transaction rechecks eligibility and locks/serialises conflicting writes.
- A vehicle cannot be active on two bookings.
- A booking cannot have two concurrent active assignments.
- Every offer, accept, decline, reassignment, cancellation and completion is audited.

## 9. Emergency-service safeguard

Persistent UI message:

> Prototype only — this app does not contact emergency services. For ambulance assistance in Maharashtra call 108; for emergency response call 112.

The app must not suggest that creating a demo booking replaces calling emergency services. Do not implement medical triage or provide medical instructions. The request form must not collect a clinical narrative.

## 10. Demo data and retention

- Only synthetic identities, providers, vehicle labels and coordinates.
- Do not invite public users to submit real emergencies.
- Reset demo records after the event if not required for evaluation.
- Set a configurable short retention for raw location samples; the exact retention must be selected by the team and should not be represented as a legal compliance conclusion.

## 11. Incident response for prototype

If a real person submits real patient data or attempts to use the app for an emergency:
1. Do not attempt to dispatch the synthetic fleet.
2. Display/call out the official emergency fallback.
3. Notify the supervising team member.
4. Remove unnecessary real data from the demo environment safely.
5. Record the incident without copying sensitive details into public issue trackers.
