import type { LatLng, RouteResult } from "@/types/domain";
import { haversineDistanceMeters, type RoutingProvider } from "./provider";

/**
 * Deterministic mock routing provider for repeatable demo runs.
 * Estimates road distance (~1.28x straight-line) and urban speed (~24 km/h)
 * and always marks results as MOCK + isSimulated: true.
 */
export class MockRoutingProvider implements RoutingProvider {
  async getRoute(origin: LatLng, destination: LatLng): Promise<RouteResult> {
    const straightMeters = haversineDistanceMeters(origin, destination);
    const roadDistanceMeters = Math.max(250, Math.round(straightMeters * 1.28));
    // ~24 km/h (6.67 m/s) synthetic urban speed
    const durationSeconds = Math.max(60, Math.round(roadDistanceMeters / 6.67));

    // Build a 5-point interpolated polyline with a slight deterministic curve
    const steps = 4;
    const polyline: LatLng[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const curveOffset = Math.sin(t * Math.PI) * 0.0018;
      polyline.push({
        lat: Number((origin.lat + (destination.lat - origin.lat) * t + curveOffset).toFixed(6)),
        lng: Number((origin.lng + (destination.lng - origin.lng) * t - curveOffset * 0.7).toFixed(6)),
      });
    }

    return {
      distanceMeters: roadDistanceMeters,
      durationSeconds,
      polyline,
      source: "MOCK",
      isSimulated: true,
      generatedAt: new Date().toISOString(),
      warning: "SIMULATED_ROUTE",
    };
  }
}
