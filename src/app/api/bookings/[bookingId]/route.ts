import { NextRequest, NextResponse } from "next/server";
import { requireRole, resolveActor } from "@/lib/auth/permissions";
import { getServerConfig } from "@/lib/env";
import { getRoutingProvider, getStore } from "@/lib/server/store";
import { isLocationFresh } from "@/lib/server/matching/matcher";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ bookingId: string }> }
) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["PATIENT", "DRIVER", "DISPATCHER", "ADMIN"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { bookingId } = await context.params;
  const store = getStore();
  const booking = store.bookings.get(bookingId);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const activeAssignment = Array.from(store.assignments.values()).find(
    (a) =>
      a.bookingId === booking.id &&
      (a.status === "OFFERED" || a.status === "ACCEPTED" || a.status === "COMPLETED")
  );

  // Enforce role-level visibility
  if (
    auth.actor.role === "PATIENT" &&
    booking.requesterId !== auth.actor.userId
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (
    auth.actor.role === "DRIVER" &&
    (!activeAssignment || activeAssignment.driverId !== auth.actor.userId)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let assignedVehicle: {
    ambulanceId: string;
    vehicleLabel: string;
    category: string;
    providerName: string;
    location: {
      lat: number;
      lng: number;
      recordedAt: string;
      source: string;
      isSimulated: boolean;
      isStale: boolean;
    } | null;
    route: {
      distanceMeters: number;
      durationSeconds: number | null;
      source: string;
      isSimulated: boolean;
      polyline: Array<{ lat: number; lng: number }>;
      generatedAt: string;
      warning?: string;
    } | null;
  } | null = null;

  if (activeAssignment) {
    const amb = store.ambulances.find((a) => a.id === activeAssignment.ambulanceId);
    if (amb) {
      const provider = store.providers.find((p) => p.id === amb.providerId);
      const loc = store.locations.get(amb.id);
      const cfg = getServerConfig();
      const stale = loc
        ? !isLocationFresh(loc.recordedAt, cfg.LOCATION_STALE_SECONDS)
        : true;

      let routeResult = null;
      if (loc) {
        routeResult = await getRoutingProvider().getRoute(
          { lat: loc.lat, lng: loc.lng },
          { lat: booking.pickupLat, lng: booking.pickupLng }
        );
      }

      assignedVehicle = {
        ambulanceId: amb.id,
        vehicleLabel: amb.vehicleLabel,
        category: amb.category,
        providerName: provider?.name ?? "Demo Provider",
        location: loc
          ? {
              lat: loc.lat,
              lng: loc.lng,
              recordedAt: loc.recordedAt,
              source: loc.source,
              isSimulated: loc.isSimulated,
              isStale: stale,
            }
          : null,
        route: routeResult,
      };
    }
  }

  const events = store.events.filter((e) => e.bookingId === booking.id);

  return NextResponse.json({
    booking,
    assignment: activeAssignment ?? null,
    assignedVehicle,
    events,
  });
}
