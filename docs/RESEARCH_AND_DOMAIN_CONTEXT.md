# Research and Domain Context

**Research checked:** 21 December 2026. Public provider pages may change; re-check before a presentation or deployment.

## 1. Maharashtra emergency ambulance ecosystem

The Maharashtra National Health Mission describes Maharashtra Emergency Medical Services (MEMS) as a 24×7, free-of-cost ambulance service accessed through toll-free 108. The published programme description identifies Basic Life Support (BLS) and Advanced Life Support (ALS) ambulances and describes computer/GIS/GPS/automatic vehicle-location technologies. A related MEMS page describes an Emergency Response Centre at Chest Hospital, Aundh, Pune, real-time GPS/GPRS location monitoring and trained call takers/dispatchers. It also gives a fleet count of 937 (233 ALS and 704 BLS). Treat that count as a published programme figure from the page, **not as a verified live availability count**.

Official sources:

- [NHM Maharashtra — MEMS](https://nhm.maharashtra.gov.in/en/scheme/maharashtra-emergency-medical-services-mems/)
- [NHM Maharashtra — MEMS “Emergency Medical Service on Call”](https://nhm.maharashtra.gov.in/en/scheme/maharashtra-emergency-medical-services-mems-emergency-medical-service-on-call/)
- [Maharashtra Public Health Department — Emergency Medical Service helpline](https://phd.maharashtra.gov.in/en/helpline/emergency-medical-service/)
- [Maharashtra State Relief and Rehabilitation Department — emergency numbers](https://rnr.maharashtra.gov.in/en/)

**Product consequence:** Keep a persistent 108/112 fallback and never claim to connect to the state system. The prototype may demonstrate coordination among its own synthetic or explicitly participating provider fleet only.

## 2. National Ambulance Service Guidelines 2026

The Ministry of Health and Family Welfare published *Operational Guidelines for National Ambulance Service (NAS), 2026*. The NHM/NHSRC-hosted document describes:

- ambulance categories and operational norms;
- centralised call-centre/command-and-dispatch functions;
- GPS-based fleet tracking and identification of the nearest appropriate ambulance;
- need to record dispatch, scene arrival, transport start and facility arrival;
- capability and operational monitoring;
- integration goals for emergency systems, including 112.

The guideline discusses separate response stages, including dispatch time, chute time, response time, time on scene, transport time and return time. Its performance indicators include a target of less than 20 minutes for average call-to-scene response and call-centre indicators such as 95% of valid calls answered within 20 seconds and average dispatch time under 3 minutes. These are service-level policy targets, not promises that this prototype can meet or that a particular location will receive an ambulance within that time.

Sources:

- [Official NHM ambulance/MMU guideline listing](https://www.nhm.gov.in/index1.php?lang=1&level=2&lid=551&sublinkid=1175)
- [Operational Guidelines for National Ambulance Service (NAS), 2026 — PDF](https://www.nhsrcindia.org/sites/default/files/2026-09/Operational%20Guidelines%20for%20National%20Ambulance%20Services.pdf)
- [Press Information Bureau release, 29 June 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2279073&lang=1&reg=3)

**Product consequence:** Model the full assignment lifecycle and measure timestamps, but do not invent medical triage, crew qualification or vehicle capabilities.

## 3. Competitor/market scan

Publicly advertised products/services show that ambulance booking, fleet coordination and tracking already exist in the market. Examples reviewed during initial research:

- [Dial4242](https://www.dial4242.com/) — publicly presents an ambulance booking/provider platform.
- [Medulance](https://medulance.com/) — publicly presents emergency medical transport and ambulance services.
- [RED.Health](https://www.red.health/) — publicly presents emergency response and ambulance services.
- [Blinkit Ambulance](https://blinkit.com/ambulance) — publicly presents an ambulance request service in supported markets.

This is a high-level scan of vendor-published pages, not an independent product audit. Current coverage, pricing, service-level performance, geographic availability and API access must be verified directly before being stated as facts in a pitch.

**Product consequence:** “One-click booking + live map” is not sufficient differentiation. The proposal should focus on verified availability, suitability-aware matching, stale-data handling, dispatcher oversight and a transparent audit trail for a participating provider network.

## 4. Maps and routing

Google Maps Platform documents Routes API usage-based billing and India-specific SKU/pricing information. The team must re-check current pricing, quotas, billing requirements and service terms before enabling live requests. Do not place route-service secrets in client code. A deterministic mock route adapter is mandatory for the demo fallback.

- [Google Routes API usage and billing](https://developers.google.com/maps/documentation/routes/usage-and-billing)
- [Google Maps Platform India pricing](https://developers.google.com/maps/billing-and-pricing/pricing-india?hl=en)
- [Google Routes API quick reference](https://developers.google.com/maps/documentation/routes/quick-reference?hl=en)

## 5. Framework and database security references

- [Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)

Supabase recommends enabling RLS on exposed tables and using policies/grants to control access. Treat this as required implementation work, not optional hardening.

## 6. Research limitations and claims to avoid

- Do not claim that 108/112 APIs are publicly available.
- Do not claim the platform can access Maharashtra MEMS fleet GPS.
- Do not claim a provider has agreed to participate until written confirmation exists.
- Do not claim the closest ambulance is medically appropriate solely based on distance.
- Do not claim live ETA when using mock/simulated route data.
- Do not state competitors' exact coverage or performance without current first-party confirmation.
- Do not convert government operational targets into user-facing arrival guarantees.
