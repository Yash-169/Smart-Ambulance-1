import { NextRequest, NextResponse } from "next/server";
import { requireRole, resolveActor } from "@/lib/auth/permissions";
import { getStore } from "@/lib/server/store";

export async function GET(req: NextRequest) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["DRIVER"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const store = getStore();
  const link = store.driverLinks.find(
    (l) => l.driverId === auth.actor.userId && l.endedAt === null
  );
  if (!link) {
    return NextResponse.json({
      driverId: auth.actor.userId,
      vehicle: null,
      location: null,
      activeAssignment: null,
      booking: null,
    });
  }

  const vehicle = store.ambulances.find((a) => a.id === link.ambulanceId) ?? null;
  const location = vehicle ? (store.locations.get(vehicle.id) ?? null) : null;
  const activeAssignment =
    Array.from(store.assignments.values()).find(
      (a) =>
        a.driverId === auth.actor.userId &&
        (a.status === "OFFERED" || a.status === "ACCEPTED")
    ) ?? null;
  const booking = activeAssignment
    ? (store.bookings.get(activeAssignment.bookingId) ?? null)
    : null;

  return NextResponse.json({
    driverId: auth.actor.userId,
    driverName: link.driverName,
    isOnDuty: link.isOnDuty,
    vehicle,
    location,
    activeAssignment,
    booking,
  });
}
