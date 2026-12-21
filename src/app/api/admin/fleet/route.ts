import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, resolveActor } from "@/lib/auth/permissions";
import { adminUpdateProviderStatus, getStore } from "@/lib/server/store";

const adminActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("SET_PROVIDER_STATUS"),
    providerId: z.string().min(1),
    status: z.enum(["PENDING", "VERIFIED", "SUSPENDED"]),
  }),
  z.object({
    action: z.literal("TOGGLE_DRIVER_DUTY"),
    driverId: z.string().min(1),
    isOnDuty: z.boolean(),
  }),
  z.object({
    action: z.literal("TOGGLE_VEHICLE_ACTIVE"),
    ambulanceId: z.string().min(1),
    isActive: z.boolean(),
  }),
]);

export async function GET(req: NextRequest) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["ADMIN", "DISPATCHER"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const store = getStore();
  return NextResponse.json({
    providers: store.providers,
    ambulances: store.ambulances,
    driverLinks: store.driverLinks,
  });
}

export async function POST(req: NextRequest) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["ADMIN"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = adminActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const store = getStore();
  const payload = parsed.data;
  if (payload.action === "SET_PROVIDER_STATUS") {
    const updated = adminUpdateProviderStatus(
      payload.providerId,
      payload.status
    );
    if (!updated) {
      return NextResponse.json({ error: "Provider not found" }, { status: 404 });
    }
    return NextResponse.json({ provider: updated });
  }

  if (payload.action === "TOGGLE_DRIVER_DUTY") {
    const link = store.driverLinks.find(
      (l) => l.driverId === payload.driverId && l.endedAt === null
    );
    if (!link) {
      return NextResponse.json({ error: "Driver link not found" }, { status: 404 });
    }
    link.isOnDuty = payload.isOnDuty;
    return NextResponse.json({ driverLink: link });
  }

  const amb = store.ambulances.find((a) => a.id === payload.ambulanceId);
  if (!amb) {
    return NextResponse.json({ error: "Ambulance not found" }, { status: 404 });
  }
  amb.isActive = payload.isActive;
  return NextResponse.json({ ambulance: amb });
}
