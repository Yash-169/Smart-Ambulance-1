import { NextRequest, NextResponse } from "next/server";
import { requireRole, resolveActor } from "@/lib/auth/permissions";
import { locationUpdateSchema } from "@/lib/validation/schemas";
import { updateAmbulanceLocationInStore } from "@/lib/server/store";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ ambulanceId: string }> }
) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["DRIVER"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = locationUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const { ambulanceId } = await context.params;
  const res = updateAmbulanceLocationInStore({
    ambulanceId,
    driverId: auth.actor.userId,
    lat: parsed.data.lat,
    lng: parsed.data.lng,
    accuracyMeters: parsed.data.accuracyMeters ?? null,
    source: parsed.data.source,
    recordedAt: parsed.data.recordedAt,
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }

  return NextResponse.json({ location: res.location });
}
