import { NextResponse } from "next/server";
import { getServerConfig, isSupabaseConfigured } from "@/lib/env";

export async function GET() {
  const cfg = getServerConfig();
  return NextResponse.json({
    status: "ok",
    demoMode: cfg.DEMO_MODE,
    routesProvider: cfg.ROUTES_PROVIDER,
    supabaseConfigured: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  });
}
