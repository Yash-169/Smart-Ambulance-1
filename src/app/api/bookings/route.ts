import { NextRequest, NextResponse } from "next/server";
import { requireRole, resolveActor } from "@/lib/auth/permissions";
import { createBookingSchema } from "@/lib/validation/schemas";
import { createBookingInStore, getStore } from "@/lib/server/store";

export async function GET(req: NextRequest) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["PATIENT", "DISPATCHER", "ADMIN"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const store = getStore();
  const all = Array.from(store.bookings.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  const visible =
    auth.actor.role === "PATIENT"
      ? all.filter((b) => b.requesterId === auth.actor.userId)
      : all;

  return NextResponse.json({ bookings: visible });
}

export async function POST(req: NextRequest) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["PATIENT"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const headerKey = req.headers.get("idempotency-key")?.trim();
  const idempotencyKey = parsed.data.idempotencyKey ?? headerKey ?? undefined;

  const { booking, deduplicated } = createBookingInStore({
    requesterId: auth.actor.userId,
    pickup: parsed.data.pickup,
    pickupLabel: parsed.data.pickupLabel,
    contactPhone: parsed.data.contactPhone,
    pickupInstructions: parsed.data.pickupInstructions ?? null,
    idempotencyKey,
  });

  return NextResponse.json(
    { booking, deduplicated },
    { status: deduplicated ? 200 : 201 }
  );
}
