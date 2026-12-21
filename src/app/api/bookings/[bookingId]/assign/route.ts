import { NextRequest, NextResponse } from "next/server";
import { requireRole, resolveActor } from "@/lib/auth/permissions";
import { assignVehicleSchema } from "@/lib/validation/schemas";
import { assignAmbulanceInStore } from "@/lib/server/store";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ bookingId: string }> }
) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["DISPATCHER", "ADMIN"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = assignVehicleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const { bookingId } = await context.params;
  const res = assignAmbulanceInStore({
    bookingId,
    ambulanceId: parsed.data.ambulanceId,
    dispatcherId: auth.actor.userId,
    note: parsed.data.dispatcherNote,
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }

  return NextResponse.json({ assignment: res.assignment, booking: res.booking });
}
