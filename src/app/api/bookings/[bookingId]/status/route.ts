import { NextRequest, NextResponse } from "next/server";
import { requireRole, resolveActor } from "@/lib/auth/permissions";
import { bookingStatusUpdateSchema } from "@/lib/validation/schemas";
import { updateBookingStatusInStore } from "@/lib/server/store";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ bookingId: string }> }
) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["PATIENT", "DRIVER", "DISPATCHER", "ADMIN"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bookingStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const { bookingId } = await context.params;
  const res = updateBookingStatusInStore({
    bookingId,
    actorId: auth.actor.userId,
    actorRole: auth.actor.role,
    toStatus: parsed.data.status,
    reasonCode: parsed.data.reasonCode ?? null,
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }

  return NextResponse.json({ booking: res.booking });
}
