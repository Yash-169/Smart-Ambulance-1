import { NextRequest, NextResponse } from "next/server";
import { requireRole, resolveActor } from "@/lib/auth/permissions";
import { resetStore } from "@/lib/server/store";

export async function POST(req: NextRequest) {
  const actor = resolveActor(req);
  const auth = requireRole(actor, ["DISPATCHER", "ADMIN"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  resetStore();
  return NextResponse.json({
    ok: true,
    message: "Synthetic demo fleet and bookings reset to initial Pune seed state.",
  });
}
