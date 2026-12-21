import type {
  Ambulance,
  AmbulanceLocation,
  Assignment,
  CandidateRecommendation,
  DriverVehicleLink,
  LatLng,
  Provider,
  RequiredCapability,
} from "@/types/domain";
import { haversineDistanceMeters, type RoutingProvider } from "@/lib/maps/provider";

export interface MatchingInput {
  pickup: LatLng;
  requiredCapability: RequiredCapability;
  serviceRadiusKm: number;
  staleSeconds: number;
  nowMs?: number;
  providers: Provider[];
  ambulances: Ambulance[];
  driverLinks: DriverVehicleLink[];
  locations: Map<string, AmbulanceLocation>;
  activeAssignments: Assignment[];
  routingProvider: RoutingProvider;
}

export interface MatchingOutput {
  candidates: CandidateRecommendation[];
  excluded: Array<{ vehicleLabel: string; reasons: string[] }>;
  noEligibleVehicleReason: string | null;
}

export function isLocationFresh(
  recordedAtIso: string,
  staleSeconds: number,
  nowMs = Date.now()
): boolean {
  const recordedMs = Date.parse(recordedAtIso);
  if (Number.isNaN(recordedMs)) return false;
  return nowMs - recordedMs <= staleSeconds * 1000;
}

export async function rankEligibleAmbulances(
  input: MatchingInput
): Promise<MatchingOutput> {
  const nowMs = input.nowMs ?? Date.now();
  const providerById = new Map(input.providers.map((p) => [p.id, p]));
  const activeLinkByAmbulance = new Map(
    input.driverLinks
      .filter((l) => l.endedAt === null)
      .map((l) => [l.ambulanceId, l])
  );
  const busyAmbulanceIds = new Set(
    input.activeAssignments
      .filter((a) => a.status === "OFFERED" || a.status === "ACCEPTED")
      .map((a) => a.ambulanceId)
  );

  const preFiltered: Array<{
    ambulance: Ambulance;
    provider: Provider;
    location: AmbulanceLocation;
    distanceMeters: number;
    reasons: string[];
  }> = [];
  const excluded: Array<{ vehicleLabel: string; reasons: string[] }> = [];

  for (const amb of input.ambulances) {
    const failReasons: string[] = [];
    const provider = providerById.get(amb.providerId);

    if (!provider || provider.status !== "VERIFIED") {
      failReasons.push("PROVIDER_NOT_VERIFIED");
    }
    if (!amb.isActive) {
      failReasons.push("VEHICLE_INACTIVE");
    }
    if (amb.availability !== "AVAILABLE") {
      failReasons.push(`VEHICLE_${amb.availability}`);
    }
    if (busyAmbulanceIds.has(amb.id)) {
      failReasons.push("ACTIVE_ASSIGNMENT_EXISTS");
    }

    const driverLink = activeLinkByAmbulance.get(amb.id);
    if (!driverLink || !driverLink.isOnDuty) {
      failReasons.push("DRIVER_OFF_DUTY_OR_UNLINKED");
    }

    const loc = input.locations.get(amb.id);
    if (!loc) {
      failReasons.push("LOCATION_MISSING");
    } else if (!isLocationFresh(loc.recordedAt, input.staleSeconds, nowMs)) {
      failReasons.push("LOCATION_STALE");
    }

    if (
      input.requiredCapability !== "ANY_VERIFIED" &&
      amb.category !== input.requiredCapability
    ) {
      failReasons.push("CAPABILITY_MISMATCH");
    }

    let distanceMeters = Number.POSITIVE_INFINITY;
    if (loc) {
      distanceMeters = haversineDistanceMeters(
        { lat: loc.lat, lng: loc.lng },
        input.pickup
      );
      if (distanceMeters > input.serviceRadiusKm * 1000) {
        failReasons.push("OUTSIDE_SERVICE_RADIUS");
      }
    }

    if (failReasons.length > 0 || !provider || !loc) {
      excluded.push({ vehicleLabel: amb.vehicleLabel, reasons: failReasons });
      continue;
    }

    preFiltered.push({
      ambulance: amb,
      provider,
      location: loc,
      distanceMeters,
      reasons: [
        "VERIFIED_PROVIDER",
        "AVAILABLE",
        "DRIVER_ON_DUTY",
        "FRESH_LOCATION",
        input.requiredCapability === "ANY_VERIFIED"
          ? "VERIFIED_CAPABILITY"
          : "CAPABILITY_MATCH",
      ],
    });
  }

  // Pre-rank by straight-line distance and take shortlist of 5 for routing lookup
  preFiltered.sort((a, b) => a.distanceMeters - b.distanceMeters);
  const shortlist = preFiltered.slice(0, 5);

  const candidates: CandidateRecommendation[] = [];
  for (const item of shortlist) {
    const route = await input.routingProvider.getRoute(
      { lat: item.location.lat, lng: item.location.lng },
      input.pickup
    );
    const warnings: string[] = [];
    if (route.isSimulated || item.location.isSimulated) {
      warnings.push("SIMULATED_DATA");
    }
    if (route.source === "UNAVAILABLE") {
      warnings.push(route.warning ?? "ETA_UNAVAILABLE");
    }

    candidates.push({
      ambulanceId: item.ambulance.id,
      vehicleLabel: item.ambulance.vehicleLabel,
      providerName: item.provider.name,
      category: item.ambulance.category,
      distanceMeters: route.distanceMeters,
      etaSeconds: route.durationSeconds,
      etaSource: route.source,
      isSimulated: route.isSimulated || item.location.isSimulated,
      locationUpdatedAt: item.location.recordedAt,
      locationSource: item.location.source,
      eligibleReasons: item.reasons,
      warnings,
      routePolyline: route.polyline,
    });
  }

  // Final rank: shortest valid ETA first, fallback to distance
  candidates.sort((a, b) => {
    if (a.etaSeconds !== null && b.etaSeconds !== null) {
      return a.etaSeconds - b.etaSeconds;
    }
    if (a.etaSeconds !== null) return -1;
    if (b.etaSeconds !== null) return 1;
    return a.distanceMeters - b.distanceMeters;
  });

  return {
    candidates,
    excluded,
    noEligibleVehicleReason:
      candidates.length === 0
        ? "No verified, available, on-duty ambulance with a fresh location matched the requirement within the service radius."
        : null,
  };
}
