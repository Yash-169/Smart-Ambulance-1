# Risks, Assumptions and Open Questions

## Risk register

| ID | Risk | Impact | Mitigation | Status |
|---|---|---|---|---|
| R-01 | No participating ambulance provider | Real-world validation impossible | Synthetic fleet; describe demo honestly; seek authorised stakeholder feedback | Open |
| R-02 | User mistakes prototype for emergency service | Critical safety risk | Persistent warning + 108/112 fallback; no public real booking | Required control |
| R-03 | Stale GPS makes vehicle appear available/nearby | Incorrect recommendation | Stale threshold; visibly show last update; exclude stale vehicle | Required control |
| R-04 | Vehicle capability not represented accurately | Unsuitable recommendation | Provider/admin verified capability; dispatcher confirms requirement | Required control |
| R-05 | Browser suspends background location | Misleading tracking | Foreground-only statement; stale indicator; native app later | Known limitation |
| R-06 | Route API key/cost/terms unavailable | Live ETA cannot be demonstrated | Mock route adapter with visible simulated label | Mitigated |
| R-07 | Concurrent assignment causes double booking | Operational integrity failure | Atomic transaction, row locks and unique constraints | Required test |
| R-08 | Patient or driver data exposed | Privacy harm | RLS, least privilege, synthetic data and access tests | Required control |
| R-09 | Team overbuilds advanced AI features | MVP incomplete | No AI/triage; timebox and use implementation plan | Required control |
| R-10 | No judging criteria or deadline supplied | Scope may be misprioritised | Keep this baseline modular; revisit when rules arrive | Open |
| R-11 | Map SDK and route data terms conflict | Compliance issue | Use one configured map/routing provider and review terms | Required check |
| R-12 | ETA interpreted as guarantee | User expectation risk | Label estimate/source/time; no arrival promise | Required control |

## Assumptions

- Initial demo geography is Pune, Maharashtra; confirm with team.
- No real operator access has been confirmed.
- Demo data is synthetic.
- One Next.js PWA is preferred to multiple apps.
- Supabase and Google Maps can be used subject to event rules, account access and cost.
- Dispatcher confirmation is part of the MVP.

## Open questions to revisit

1. Is there a real ambulance operator, hospital or provider willing to participate in a controlled, authorised test?
2. Is Pune the actual project geography?
3. What are the hackathon deadline, team size, judging criteria and technology rules?
4. Does the team have Android/React/Next.js/Supabase skills?
5. Are Google Maps keys/billing available, or should the demo remain fully simulated?
6. Is a native Android driver app explicitly required by the organisers?
7. Are there approved project partners and a documented procedure for testing without real emergencies?

## Explicit exclusions

No AI symptom triage, no automatic medical prioritisation, no government dispatch integration, no public launch and no real emergency use.
