import { NextRequest, NextResponse } from "next/server";
import { requireRole, resolveActor } from "@/lib/auth/permissions";
import { availabilityUpdateSchema } from "@/lib/validation/schemas";
import { updateAmbulanceAvailabilityInStore } from "@/lib/server/store";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ ambulanceId: string }> }
) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["DRIVER", "ADMIN"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = availabilityUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const { ambulanceId } = await context.params;
  const res = updateAmbulanceAvailabilityInStore({
    ambulanceId,
    actorId: auth.actor.userId,
    actorRole: auth.actor.role,
    availability: parsed.data.availability,
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }

  return NextResponse.json({ ambulance: res.ambulance });
}
