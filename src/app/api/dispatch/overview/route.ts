import { NextRequest, NextResponse } from "next/server";
import { requireRole, resolveActor } from "@/lib/auth/permissions";
import { getServerConfig } from "@/lib/env";
import { getStore } from "@/lib/server/store";
import { isLocationFresh } from "@/lib/server/matching/matcher";

export async function GET(req: NextRequest) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["DISPATCHER", "ADMIN"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const store = getStore();
  const cfg = getServerConfig();
  const providerById = new Map(store.providers.map((p) => [p.id, p]));
  const linkByAmb = new Map(
    store.driverLinks
      .filter((l) => l.endedAt === null)
      .map((l) => [l.ambulanceId, l])
  );

  const fleet = store.ambulances.map((amb) => {
    const provider = providerById.get(amb.providerId);
    const link = linkByAmb.get(amb.id);
    const loc = store.locations.get(amb.id);
    const isStale = loc
      ? !isLocationFresh(loc.recordedAt, cfg.LOCATION_STALE_SECONDS)
      : true;

    return {
      ...amb,
      providerName: provider?.name ?? "Unknown",
      providerStatus: provider?.status ?? "PENDING",
      driverId: link?.driverId ?? null,
      driverName: link?.driverName ?? null,
      driverOnDuty: link?.isOnDuty ?? false,
      location: loc ?? null,
      isLocationStale: isStale,
    };
  });

  const bookings = Array.from(store.bookings.values())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((b) => {
      // Mask full phone in overview list unless needed
      const maskedPhone =
        b.contactPhone.length > 4
          ? `***${b.contactPhone.slice(-4)}`
          : "****";
      const activeAssignment = Array.from(store.assignments.values()).find(
        (a) =>
          a.bookingId === b.id &&
          (a.status === "OFFERED" || a.status === "ACCEPTED")
      );
      return {
        ...b,
        contactPhone: maskedPhone,
        activeAssignment: activeAssignment ?? null,
      };
    });

  return NextResponse.json({
    summary: {
      totalBookings: bookings.length,
      awaitingAction: bookings.filter(
        (b) => b.status === "REQUESTED" || b.status === "UNDER_REVIEW"
      ).length,
      activeTrips: bookings.filter((b) =>
        ["ASSIGNED", "ACCEPTED", "EN_ROUTE", "ARRIVED", "TRANSPORTING"].includes(
          b.status
        )
      ).length,
      availableVehicles: fleet.filter(
        (f) =>
          f.availability === "AVAILABLE" &&
          f.providerStatus === "VERIFIED" &&
          !f.isLocationStale &&
          f.driverOnDuty
      ).length,
    },
    bookings,
    fleet,
    generatedAt: new Date().toISOString(),
  });
}
