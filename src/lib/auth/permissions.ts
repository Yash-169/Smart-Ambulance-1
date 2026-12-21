import type { NextRequest } from "next/server";
import type { AppRole } from "@/types/domain";

export interface SessionActor {
  userId: string;
  role: AppRole;
  displayName: string;
  isDemoSession: boolean;
}

export const DEMO_ACTORS: Record<AppRole, SessionActor> = {
  PATIENT: {
    userId: "demo-patient-01",
    role: "PATIENT",
    displayName: "Aarav (Demo Patient)",
    isDemoSession: true,
  },
  DRIVER: {
    userId: "demo-driver-01",
    role: "DRIVER",
    displayName: "Vikram (DEMO-AMB-01)",
    isDemoSession: true,
  },
  DISPATCHER: {
    userId: "demo-dispatcher-01",
    role: "DISPATCHER",
    displayName: "Meera (Demo Dispatcher)",
    isDemoSession: true,
  },
  ADMIN: {
    userId: "demo-admin-01",
    role: "ADMIN",
    displayName: "Rohan (Demo Admin)",
    isDemoSession: true,
  },
};

const VALID_ROLES = new Set<AppRole>(["PATIENT", "DRIVER", "DISPATCHER", "ADMIN"]);

/**
 * Resolves the authenticated actor for API routes.
 * In DEMO_MODE without Supabase session cookies, accepts the `x-demo-role`
 * (and optional `x-demo-user-id` for multi-driver testing) header so each
 * role screen can be tested deterministically. Never trusts role in request body.
 */
export function resolveActor(req: NextRequest): SessionActor | null {
  const demoMode = process.env.DEMO_MODE !== "false";
  if (!demoMode) {
    return null;
  }

  const rawRole = (req.headers.get("x-demo-role") ?? "PATIENT").toUpperCase() as AppRole;
  if (!VALID_ROLES.has(rawRole)) {
    return null;
  }

  const base = DEMO_ACTORS[rawRole];
  const customUserId = req.headers.get("x-demo-user-id")?.trim();
  if (customUserId && customUserId.length <= 64) {
    return {
      ...base,
      userId: customUserId,
    };
  }
  return base;
}

export function requireRole(
  actor: SessionActor | null,
  allowed: AppRole[]
): { ok: true; actor: SessionActor } | { ok: false; status: 401 | 403; error: string } {
  if (!actor) {
    return { ok: false, status: 401, error: "Authentication required" };
  }
  if (!allowed.includes(actor.role)) {
    return { ok: false, status: 403, error: "Insufficient permissions for this action" };
  }
  return { ok: true, actor };
}
