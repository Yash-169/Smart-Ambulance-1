import { NextRequest, NextResponse } from "next/server";
import { requireRole, resolveActor } from "@/lib/auth/permissions";
import { driverResponseSchema } from "@/lib/validation/schemas";
import { respondToAssignmentInStore } from "@/lib/server/store";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ assignmentId: string }> }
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

  const parsed = driverResponseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const { assignmentId } = await context.params;
  const res = respondToAssignmentInStore({
    assignmentId,
    driverId: auth.actor.userId,
    decision: parsed.data.decision,
    reasonCode: parsed.data.decision === "DECLINE" ? parsed.data.reasonCode : undefined,
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }

  return NextResponse.json({ assignment: res.assignment, booking: res.booking });
}
