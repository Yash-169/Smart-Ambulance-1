# Hackathon Demo Script

**Demo length:** Adapt to judging slot.  
**All records:** Synthetic. All simulated location/ETA data must carry a visible label.

## 1. Opening (20–30 seconds)

“Our project demonstrates a dispatcher-supervised ambulance coordination workflow. It is a prototype, not an emergency service and does not connect to 108 or 112. Our focus is verified availability, suitability-aware matching, location freshness and transparent tracking.”

Point out the persistent emergency fallback warning.

## 2. Patient request

- Open patient demo account.
- Request a demo ambulance.
- Use a seeded location or manually adjust the pin.
- Submit a short pickup instruction.
- Show request ID and `REQUESTED` status.

## 3. Dispatcher decision

- Open dispatcher view.
- Show request arriving.
- Show several synthetic ambulances: one busy, one stale, one unverified and two eligible.
- Request recommendation.
- Explain candidate filtering: eligibility first, road ETA ranking second.
- Confirm the recommended eligible vehicle.

## 4. Driver acceptance

- Switch to driver account.
- Show assignment offer.
- Accept assignment.
- Change status to `EN_ROUTE`.

## 5. Live-looking tracking, honestly labelled

- Show simulated location moving along seeded route points.
- Show status update on patient screen.
- Point to `SIMULATED LOCATION`, `SIMULATED ETA` and last-update time.
- Explain that a real pilot would need provider-authorised device/location integration and a reviewed routing provider.

## 6. Complete the trip

- Driver marks `ARRIVED`, `TRANSPORTING`, then `COMPLETED`.
- Patient sees event timeline and completion.
- Dispatcher sees operational timestamps.

## 7. Show one failure case

Pick one: stale vehicle excluded; no eligible ambulance; driver declines; route provider fails and ETA changes to unavailable. Explain how the app avoids false availability/ETA claims.

## 8. Close

“Our MVP proves the software workflow, not emergency-service performance. The next step is validation with an authorised ambulance provider and qualified operational stakeholders. We would not connect to public dispatch systems without permission and documented integration.”

## Demo reset

Run the documented seed/reset process. Verify all synthetic vehicles return to their starting coordinates and no stale assignments remain.
