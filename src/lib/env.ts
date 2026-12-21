import { z } from "zod";

const serverEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().optional().default(""),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional().default(""),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(""),
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: z.string().optional().default(""),
  GOOGLE_MAPS_ROUTES_API_KEY: z.string().optional().default(""),
  ROUTES_PROVIDER: z.enum(["mock", "google"]).default("mock"),
  DEMO_MODE: z
    .string()
    .optional()
    .default("true")
    .transform((v) => v !== "false"),
  LOCATION_STALE_SECONDS: z.coerce.number().int().positive().default(90),
  ASSIGNMENT_ACK_TIMEOUT_SECONDS: z.coerce.number().int().positive().default(60),
  DEMO_SERVICE_RADIUS_KM: z.coerce.number().positive().default(20),
});

export function getServerConfig() {
  return serverEnvSchema.parse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    GOOGLE_MAPS_ROUTES_API_KEY: process.env.GOOGLE_MAPS_ROUTES_API_KEY,
    ROUTES_PROVIDER: process.env.ROUTES_PROVIDER,
    DEMO_MODE: process.env.DEMO_MODE,
    LOCATION_STALE_SECONDS: process.env.LOCATION_STALE_SECONDS,
    ASSIGNMENT_ACK_TIMEOUT_SECONDS: process.env.ASSIGNMENT_ACK_TIMEOUT_SECONDS,
    DEMO_SERVICE_RADIUS_KM: process.env.DEMO_SERVICE_RADIUS_KM,
  });
}

export function isSupabaseConfigured(): boolean {
  const cfg = getServerConfig();
  return Boolean(cfg.NEXT_PUBLIC_SUPABASE_URL && cfg.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
