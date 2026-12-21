import { beforeEach, describe, expect, it } from "vitest";
import { canTransitionBookingStatus } from "@/lib/server/bookings/state-machine";
import {
  assignAmbulanceInStore,
  createBookingInStore,
  resetStore,
  respondToAssignmentInStore,
  updateBookingStatusInStore,
} from "@/lib/server/store";

describe("Booking state machine and atomic assignment", () => {
  beforeEach(() => {
    resetStore();
  });

  it("enforces valid driver status transitions and rejects invalid jumps", () => {
    expect(canTransitionBookingStatus("ACCEPTED", "EN_ROUTE", "DRIVER")).toBe(true);
    expect(canTransitionBookingStatus("ACCEPTED", "COMPLETED", "DRIVER")).toBe(false);
    expect(canTransitionBookingStatus("ASSIGNED", "EN_ROUTE", "DRIVER")).toBe(false);
    expect(canTransitionBookingStatus("EN_ROUTE", "CANCELLED", "PATIENT")).toBe(false);
  });

  it("prevents double-assignment of the same vehicle or booking", () => {
    const { booking: b1 } = createBookingInStore({
      requesterId: "demo-patient-01",
      pickup: { lat: 18.5289, lng: 73.8744 },
      pickupLabel: "Pune Station",
      contactPhone: "+919800000001",
    });
    const { booking: b2 } = createBookingInStore({
      requesterId: "demo-patient-02",
      pickup: { lat: 18.5308, lng: 73.8475 },
      pickupLabel: "Shivajinagar",
      contactPhone: "+919800000002",
    });

    const first = assignAmbulanceInStore({
      bookingId: b1.id,
      ambulanceId: "22222222-2222-4222-8222-222222222201",
      dispatcherId: "demo-dispatcher-01",
    });
    expect(first.ok).toBe(true);

    // Same ambulance cannot be assigned to b2
    const second = assignAmbulanceInStore({
      bookingId: b2.id,
      ambulanceId: "22222222-2222-4222-8222-222222222201",
      dispatcherId: "demo-dispatcher-01",
    });
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.status).toBe(409);

    // Same booking b1 cannot be assigned a second ambulance
    const third = assignAmbulanceInStore({
      bookingId: b1.id,
      ambulanceId: "22222222-2222-4222-8222-222222222202",
      dispatcherId: "demo-dispatcher-01",
    });
    expect(third.ok).toBe(false);
    if (!third.ok) expect(third.status).toBe(409);
  });

  it("completes full accept -> en_route -> arrived -> transporting -> completed flow", () => {
    const { booking } = createBookingInStore({
      requesterId: "demo-patient-01",
      pickup: { lat: 18.5289, lng: 73.8744 },
      pickupLabel: "Pune Station",
      contactPhone: "+919800000001",
    });

    const assign = assignAmbulanceInStore({
      bookingId: booking.id,
      ambulanceId: "22222222-2222-4222-8222-222222222201",
      dispatcherId: "demo-dispatcher-01",
    });
    expect(assign.ok).toBe(true);
    if (!assign.ok) return;

    const accept = respondToAssignmentInStore({
      assignmentId: assign.assignment.id,
      driverId: "demo-driver-01",
      decision: "ACCEPT",
    });
    expect(accept.ok).toBe(true);

    for (const st of ["EN_ROUTE", "ARRIVED", "TRANSPORTING", "COMPLETED"] as const) {
      const step = updateBookingStatusInStore({
        bookingId: booking.id,
        actorId: "demo-driver-01",
        actorRole: "DRIVER",
        toStatus: st,
      });
      expect(step.ok).toBe(true);
    }
  });
});
