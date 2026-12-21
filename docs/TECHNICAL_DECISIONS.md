# Technical Decisions and Rationale

## ADR-001: One responsive PWA instead of native apps

**Decision:** Use one Next.js responsive PWA for all roles in MVP.  
**Reason:** Shorter build path, one deployment, easy demonstration on phones and desktop.  
**Trade-off:** Background location is not guaranteed when browser page is inactive.  
**Revisit when:** An authorised provider pilot requires reliable background GPS or native navigation.

## ADR-002: Modular monolith instead of microservices

**Decision:** Keep UI and Route Handlers in one Next.js app; use Supabase as managed backend platform.  
**Reason:** Hackathon-scale domain, fewer deployable components and easier debugging.  
**Trade-off:** Server modules need clear boundaries to avoid tight coupling.  
**Revisit when:** Operational load, team ownership or uptime needs justify separate services.

## ADR-003: Supabase Auth + PostgreSQL + Realtime

**Decision:** Use Supabase for identity, relational records and authorised realtime updates.  
**Reason:** Managed services reduce infrastructure work and relational constraints are useful for assignment integrity.  
**Trade-off:** Requires correct RLS policies and understanding of service-role key boundaries.  
**Revisit when:** The event mandates a different cloud/backend provider.

## ADR-004: Dispatcher-confirmed assignment

**Decision:** Matching recommends; dispatcher confirms.  
**Reason:** Vehicle capability and operational context should not be inferred from patient text. Human oversight is necessary for a safe prototype and real-world workflow.  
**Trade-off:** One-tap request does not mean unsupervised autonomous dispatch.  
**Revisit when:** A qualified operator and documented rules approve a limited automated workflow.

## ADR-005: Deterministic rules, not AI triage

**Decision:** Use deterministic eligibility and ranking. Do not build an AI medical triage model.  
**Reason:** No clinically validated dataset, qualified clinical governance or need for diagnosis exists in this MVP. Rules are testable and explainable.  
**Trade-off:** The MVP does not predict medical urgency.  
**Revisit when:** A legitimate, clinically governed research or integration requirement is established.

## ADR-006: Provider adapter for routing

**Decision:** Define a routing provider interface, with mock routing for the demo and Google Routes API as the configured live-provider implementation.  
**Reason:** The demo must remain repeatable; live route data must have a single provider and terms-compatible map display.  
**Trade-off:** Live mode needs keys, configuration, quotas and billing review.  
**Revisit when:** Event constraints, cost or map terms require another provider.

## ADR-007: Simulation-first fleet and location

**Decision:** Seed fictional providers/vehicles and use a deterministic simulator by default.  
**Reason:** No operator partnership has been confirmed and the system must not imply real dispatch.  
**Trade-off:** Demo proves workflow and software behaviour, not real-world response performance.  
**Revisit when:** A provider authorises a controlled test using approved vehicles and personnel.

## ADR-008: No medical records in MVP

**Decision:** Store pickup coordinates, callback number, short pickup/access instruction and operational status only.  
**Reason:** Medical details are unnecessary to demonstrate booking/dispatch and would raise risk.  
**Trade-off:** Dispatchers must perform any real intake using their authorised process outside this prototype.  
**Revisit when:** A qualified partner defines lawful, necessary and secure clinical data requirements.

## Open decisions

- Confirm target geography and provider model.
- Confirm team language/framework familiarity.
- Confirm Google Maps project/keys and event budget.
- Confirm judging rubric, deadline, team size and deployment restrictions.
- Confirm if a real partner exists and what exact test permissions are available.
