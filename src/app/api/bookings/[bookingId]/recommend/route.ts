import { NextRequest, NextResponse } from "next/server";
import { requireRole, resolveActor } from "@/lib/auth/permissions";
import { recommendVehiclesSchema } from "@/lib/validation/schemas";
import { recommendForBooking } from "@/lib/server/store";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ bookingId: string }> }
) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["DISPATCHER", "ADMIN"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const parsed = recommendVehiclesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const { bookingId } = await context.params;
  const result = await recommendForBooking({
    bookingId,
    requiredCapability: parsed.data.requiredCapability,
    serviceRadiusKm: parsed.data.serviceRadiusKm,
  });

  if (result.status !== 200) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(result.data);
}
