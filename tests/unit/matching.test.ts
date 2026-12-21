import { describe, expect, it } from "vitest";
import { MockRoutingProvider } from "@/lib/maps/mock-routes";
import { rankEligibleAmbulances } from "@/lib/server/matching/matcher";
import type {
  Ambulance,
  AmbulanceLocation,
  Assignment,
  DriverVehicleLink,
  Provider,
} from "@/types/domain";

const nowMs = Date.parse("2026-12-21T12:00:00Z");
const freshIso = "2026-12-21T11:59:30Z"; // 30s old
const staleIso = "2026-12-21T11:50:00Z"; // 10m old

const providers: Provider[] = [
  {
    id: "p-verified",
    name: "Verified Demo",
    status: "VERIFIED",
    serviceAreaLabel: "Pune",
    isDemo: true,
  },
  {
    id: "p-pending",
    name: "Pending Demo",
    status: "PENDING",
    serviceAreaLabel: "Pune",
    isDemo: true,
  },
];

const ambulances: Ambulance[] = [
  {
    id: "amb-good-bls",
    providerId: "p-verified",
    vehicleLabel: "DEMO-AMB-01",
    category: "BLS",
    capabilities: {},
    availability: "AVAILABLE",
    isActive: true,
    isDemo: true,
  },
  {
    id: "amb-good-als",
    providerId: "p-verified",
    vehicleLabel: "DEMO-AMB-02",
    category: "ALS",
    capabilities: {},
    availability: "AVAILABLE",
    isActive: true,
    isDemo: true,
  },
  {
    id: "amb-stale",
    providerId: "p-verified",
    vehicleLabel: "DEMO-AMB-STALE",
    category: "BLS",
    capabilities: {},
    availability: "AVAILABLE",
    isActive: true,
    isDemo: true,
  },
  {
    id: "amb-unverified",
    providerId: "p-pending",
    vehicleLabel: "DEMO-AMB-UNVERIFIED",
    category: "BLS",
    capabilities: {},
    availability: "AVAILABLE",
    isActive: true,
    isDemo: true,
  },
  {
    id: "amb-offduty",
    providerId: "p-verified",
    vehicleLabel: "DEMO-AMB-OFFDUTY",
    category: "BLS",
    capabilities: {},
    availability: "AVAILABLE",
    isActive: true,
    isDemo: true,
  },
  {
    id: "amb-busy",
    providerId: "p-verified",
    vehicleLabel: "DEMO-AMB-BUSY",
    category: "BLS",
    capabilities: {},
    availability: "AVAILABLE",
    isActive: true,
    isDemo: true,
  },
];

const driverLinks: DriverVehicleLink[] = [
  { id: "l1", driverId: "d1", driverName: "D1", ambulanceId: "amb-good-bls", isOnDuty: true, endedAt: null },
  { id: "l2", driverId: "d2", driverName: "D2", ambulanceId: "amb-good-als", isOnDuty: true, endedAt: null },
  { id: "l3", driverId: "d3", driverName: "D3", ambulanceId: "amb-stale", isOnDuty: true, endedAt: null },
  { id: "l4", driverId: "d4", driverName: "D4", ambulanceId: "amb-unverified", isOnDuty: true, endedAt: null },
  { id: "l5", driverId: "d5", driverName: "D5", ambulanceId: "amb-offduty", isOnDuty: false, endedAt: null },
  { id: "l6", driverId: "d6", driverName: "D6", ambulanceId: "amb-busy", isOnDuty: true, endedAt: null },
];

const locations = new Map<string, AmbulanceLocation>([
  ["amb-good-bls", { ambulanceId: "amb-good-bls", lat: 18.5308, lng: 73.8475, accuracyMeters: 10, source: "SIMULATOR", isSimulated: true, recordedAt: freshIso, receivedAt: freshIso }],
  ["amb-good-als", { ambulanceId: "amb-good-als", lat: 18.5290, lng: 73.8740, accuracyMeters: 10, source: "SIMULATOR", isSimulated: true, recordedAt: freshIso, receivedAt: freshIso }],
  ["amb-stale", { ambulanceId: "amb-stale", lat: 18.5289, lng: 73.8744, accuracyMeters: 10, source: "SIMULATOR", isSimulated: true, recordedAt: staleIso, receivedAt: staleIso }],
  ["amb-unverified", { ambulanceId: "amb-unverified", lat: 18.5289, lng: 73.8744, accuracyMeters: 10, source: "SIMULATOR", isSimulated: true, recordedAt: freshIso, receivedAt: freshIso }],
  ["amb-offduty", { ambulanceId: "amb-offduty", lat: 18.5289, lng: 73.8744, accuracyMeters: 10, source: "SIMULATOR", isSimulated: true, recordedAt: freshIso, receivedAt: freshIso }],
  ["amb-busy", { ambulanceId: "amb-busy", lat: 18.5289, lng: 73.8744, accuracyMeters: 10, source: "SIMULATOR", isSimulated: true, recordedAt: freshIso, receivedAt: freshIso }],
]);

const activeAssignments: Assignment[] = [
  {
    id: "a1",
    bookingId: "b-other",
    ambulanceId: "amb-busy",
    driverId: "d6",
    status: "ACCEPTED",
    assignedBy: "disp-1",
    offeredAt: freshIso,
    respondedAt: freshIso,
    endedAt: null,
    declineReasonCode: null,
  },
];

describe("rankEligibleAmbulances", () => {
  it("excludes stale, unverified, off-duty, and busy vehicles and ranks closer eligible candidate first", async () => {
    const res = await rankEligibleAmbulances({
      pickup: { lat: 18.5289, lng: 73.8744 },
      requiredCapability: "ANY_VERIFIED",
      serviceRadiusKm: 20,
      staleSeconds: 90,
      nowMs,
      providers,
      ambulances,
      driverLinks,
      locations,
      activeAssignments,
      routingProvider: new MockRoutingProvider(),
    });

    expect(res.candidates.map((c) => c.vehicleLabel)).toEqual([
      "DEMO-AMB-02",
      "DEMO-AMB-01",
    ]);
    expect(res.candidates[0].etaSource).toBe("MOCK");
    expect(res.candidates[0].isSimulated).toBe(true);
    expect(res.noEligibleVehicleReason).toBeNull();
    expect(res.excluded.length).toBe(4);
  });

  it("filters by requested capability and returns noEligibleVehicleReason when none match", async () => {
    const res = await rankEligibleAmbulances({
      pickup: { lat: 18.5289, lng: 73.8744 },
      requiredCapability: "ALS",
      serviceRadiusKm: 20,
      staleSeconds: 90,
      nowMs,
      providers,
      ambulances: ambulances.filter((a) => a.category === "BLS"),
      driverLinks,
      locations,
      activeAssignments,
      routingProvider: new MockRoutingProvider(),
    });

    expect(res.candidates).toHaveLength(0);
    expect(res.noEligibleVehicleReason).toBeTruthy();
  });
});
