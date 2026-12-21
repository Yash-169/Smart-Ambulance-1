import type { LatLng, RouteResult } from "@/types/domain";
import { haversineDistanceMeters, type RoutingProvider } from "./provider";

/**
 * Server-only Google Routes API adapter.
 * Never fabricates a live ETA if the upstream call fails or is unconfigured:
 * returns source: "UNAVAILABLE" and durationSeconds: null.
 */
export class GoogleRoutesProvider implements RoutingProvider {
  constructor(private readonly apiKey: string) {}

  async getRoute(origin: LatLng, destination: LatLng): Promise<RouteResult> {
    const now = new Date().toISOString();
    const fallbackDistance = haversineDistanceMeters(origin, destination);

    if (!this.apiKey) {
      return {
        distanceMeters: fallbackDistance,
        durationSeconds: null,
        polyline: [origin, destination],
        source: "UNAVAILABLE",
        isSimulated: false,
        generatedAt: now,
        warning: "ROUTES_API_KEY_MISSING",
      };
    }

    try {
      const res = await fetch(
        "https://routes.googleapis.com/directions/v2:computeRoutes",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": this.apiKey,
            "X-Goog-FieldMask": "routes.duration,routes.distanceMeters",
          },
          body: JSON.stringify({
            origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
            destination: {
              location: { latLng: { latitude: destination.lat, longitude: destination.lng } },
            },
            travelMode: "DRIVE",
            routingPreference: "TRAFFIC_AWARE",
          }),
          signal: AbortSignal.timeout(4000),
        }
      );

      if (!res.ok) {
        return {
          distanceMeters: fallbackDistance,
          durationSeconds: null,
          polyline: [origin, destination],
          source: "UNAVAILABLE",
          isSimulated: false,
          generatedAt: now,
          warning: `ROUTES_UPSTREAM_${res.status}`,
        };
      }

      const data = (await res.json()) as {
        routes?: Array<{ distanceMeters?: number; duration?: string }>;
      };
      const route = data.routes?.[0];
      if (!route || typeof route.distanceMeters !== "number" || !route.duration) {
        return {
          distanceMeters: fallbackDistance,
          durationSeconds: null,
          polyline: [origin, destination],
          source: "UNAVAILABLE",
          isSimulated: false,
          generatedAt: now,
          warning: "ROUTES_EMPTY_RESPONSE",
        };
      }

      const seconds = Number(route.duration.replace("s", ""));
      return {
        distanceMeters: route.distanceMeters,
        durationSeconds: Number.isFinite(seconds) ? Math.round(seconds) : null,
        polyline: [origin, destination],
        source: "GOOGLE_ROUTES",
        isSimulated: false,
        generatedAt: now,
      };
    } catch {
      return {
        distanceMeters: fallbackDistance,
        durationSeconds: null,
        polyline: [origin, destination],
        source: "UNAVAILABLE",
        isSimulated: false,
        generatedAt: now,
        warning: "ROUTES_TIMEOUT_OR_ERROR",
      };
    }
  }
}
