import crypto from "crypto";
import type {
  Ambulance,
  AmbulanceAvailability,
  AmbulanceLocation,
  AppRole,
  Assignment,
  Booking,
  BookingEvent,
  BookingStatus,
  DeclineReasonCode,
  DriverVehicleLink,
  LatLng,
  LocationSource,
  Provider,
  ProviderStatus,
} from "@/types/domain";
import { getServerConfig } from "@/lib/env";
import { MockRoutingProvider } from "@/lib/maps/mock-routes";
import { GoogleRoutesProvider } from "@/lib/maps/google-routes";
import type { RoutingProvider } from "@/lib/maps/provider";
import { canTransitionBookingStatus } from "./bookings/state-machine";
import { isLocationFresh, rankEligibleAmbulances } from "./matching/matcher";

export interface DemoStoreState {
  providers: Provider[];
  ambulances: Ambulance[];
  driverLinks: DriverVehicleLink[];
  locations: Map<string, AmbulanceLocation>;
  bookings: Map<string, Booking>;
  assignments: Map<string, Assignment>;
  events: BookingEvent[];
  nextEventId: number;
  idempotencyIndex: Map<string, string>;
}

// Pune demo landmarks for quick selection & route simulation
export const PUNE_DEMO_LANDMARKS: Array<{
  label: string;
  lat: number;
  lng: number;
}> = [
  { label: "Shivajinagar Bus Stand (Demo)", lat: 18.5308, lng: 73.8475 },
  { label: "Deccan Gymkhana (Demo)", lat: 18.5167, lng: 73.8415 },
  { label: "Koregaon Park Lane 5 (Demo)", lat: 18.5362, lng: 73.8939 },
  { label: "Kothrud Stand (Demo)", lat: 18.5074, lng: 73.8077 },
  { label: "Pune Railway Station (Demo)", lat: 18.5289, lng: 73.8744 },
];

function createInitialState(): DemoStoreState {
  const nowIso = new Date().toISOString();
  const staleIso = new Date(Date.now() - 10 * 60 * 1000).toISOString();

  const providers: Provider[] = [
    {
      id: "11111111-1111-4111-8111-111111111101",
      name: "Sahyadri Demo Care Fleet",
      status: "VERIFIED",
      serviceAreaLabel: "Central & West Pune (Demo)",
      isDemo: true,
    },
    {
      id: "11111111-1111-4111-8111-111111111102",
      name: "Deccan Rapid Demo Transport",
      status: "VERIFIED",
      serviceAreaLabel: "East & South Pune (Demo)",
      isDemo: true,
    },
    {
      id: "11111111-1111-4111-8111-111111111103",
      name: "Unverified Test Operator",
      status: "PENDING",
      serviceAreaLabel: "Pune Fringe (Demo)",
      isDemo: true,
    },
  ];

  const ambulances: Ambulance[] = [
    {
      id: "22222222-2222-4222-8222-222222222201",
      providerId: "11111111-1111-4111-8111-111111111101",
      vehicleLabel: "DEMO-AMB-01",
      category: "BLS",
      capabilities: { oxygen: true, stretcher: true },
      availability: "AVAILABLE",
      isActive: true,
      isDemo: true,
    },
    {
      id: "22222222-2222-4222-8222-222222222202",
      providerId: "11111111-1111-4111-8111-111111111101",
      vehicleLabel: "DEMO-AMB-02",
      category: "ALS",
      capabilities: { oxygen: true, defibrillator: true, ventilator: true },
      availability: "AVAILABLE",
      isActive: true,
      isDemo: true,
    },
    {
      id: "22222222-2222-4222-8222-222222222203",
      providerId: "11111111-1111-4111-8111-111111111102",
      vehicleLabel: "DEMO-AMB-03",
      category: "BLS",
      capabilities: { oxygen: true, stretcher: true },
      availability: "AVAILABLE",
      isActive: true,
      isDemo: true,
    },
    {
      id: "22222222-2222-4222-8222-222222222204",
      providerId: "11111111-1111-4111-8111-111111111102",
      vehicleLabel: "DEMO-AMB-04",
      category: "ALS",
      capabilities: { oxygen: true, defibrillator: true },
      availability: "UNAVAILABLE",
      isActive: true,
      isDemo: true,
    },
    {
      id: "22222222-2222-4222-8222-222222222205",
      providerId: "11111111-1111-4111-8111-111111111101",
      vehicleLabel: "DEMO-AMB-05 (Stale)",
      category: "BLS",
      capabilities: { oxygen: true },
      availability: "AVAILABLE",
      isActive: true,
      isDemo: true,
    },
    {
      id: "22222222-2222-4222-8222-222222222206",
      providerId: "11111111-1111-4111-8111-111111111103",
      vehicleLabel: "DEMO-AMB-06 (Unverified)",
      category: "BLS",
      capabilities: { oxygen: true },
      availability: "AVAILABLE",
      isActive: true,
      isDemo: true,
    },
  ];

  const driverLinks: DriverVehicleLink[] = [
    {
      id: "33333333-3333-4333-8333-333333333301",
      driverId: "demo-driver-01",
      driverName: "Vikram (Demo Driver 1)",
      ambulanceId: "22222222-2222-4222-8222-222222222201",
      isOnDuty: true,
      endedAt: null,
    },
    {
      id: "33333333-3333-4333-8333-333333333302",
      driverId: "demo-driver-02",
      driverName: "Sanjay (Demo Driver 2)",
      ambulanceId: "22222222-2222-4222-8222-222222222202",
      isOnDuty: true,
      endedAt: null,
    },
    {
      id: "33333333-3333-4333-8333-333333333303",
      driverId: "demo-driver-03",
      driverName: "Kiran (Demo Driver 3)",
      ambulanceId: "22222222-2222-4222-8222-222222222203",
      isOnDuty: true,
      endedAt: null,
    },
    {
      id: "33333333-3333-4333-8333-333333333304",
      driverId: "demo-driver-04",
      driverName: "Nitin (Demo Driver 4)",
      ambulanceId: "22222222-2222-4222-8222-222222222204",
      isOnDuty: false,
      endedAt: null,
    },
    {
      id: "33333333-3333-4333-8333-333333333305",
      driverId: "demo-driver-05",
      driverName: "Prakash (Demo Driver 5)",
      ambulanceId: "22222222-2222-4222-8222-222222222205",
      isOnDuty: true,
      endedAt: null,
    },
    {
      id: "33333333-3333-4333-8333-333333333306",
      driverId: "demo-driver-06",
      driverName: "Deepak (Demo Driver 6)",
      ambulanceId: "22222222-2222-4222-8222-222222222206",
      isOnDuty: true,
      endedAt: null,
    },
  ];

  const locations = new Map<string, AmbulanceLocation>([
    [
      "22222222-2222-4222-8222-222222222201",
      {
        ambulanceId: "22222222-2222-4222-8222-222222222201",
        lat: 18.532,
        lng: 73.849,
        accuracyMeters: 12,
        source: "SIMULATOR",
        isSimulated: true,
        recordedAt: nowIso,
        receivedAt: nowIso,
      },
    ],
    [
      "22222222-2222-4222-8222-222222222202",
      {
        ambulanceId: "22222222-2222-4222-8222-222222222202",
        lat: 18.5167,
        lng: 73.8415,
        accuracyMeters: 10,
        source: "SIMULATOR",
        isSimulated: true,
        recordedAt: nowIso,
        receivedAt: nowIso,
      },
    ],
    [
      "22222222-2222-4222-8222-222222222203",
      {
        ambulanceId: "22222222-2222-4222-8222-222222222203",
        lat: 18.5362,
        lng: 73.8939,
        accuracyMeters: 15,
        source: "SIMULATOR",
        isSimulated: true,
        recordedAt: nowIso,
        receivedAt: nowIso,
      },
    ],
    [
      "22222222-2222-4222-8222-222222222204",
      {
        ambulanceId: "22222222-2222-4222-8222-222222222204",
        lat: 18.5074,
        lng: 73.8077,
        accuracyMeters: 14,
        source: "SIMULATOR",
        isSimulated: true,
        recordedAt: nowIso,
        receivedAt: nowIso,
      },
    ],
    [
      "22222222-2222-4222-8222-222222222205",
      {
        ambulanceId: "22222222-2222-4222-8222-222222222205",
        lat: 18.5089,
        lng: 73.9259,
        accuracyMeters: 18,
        source: "SIMULATOR",
        isSimulated: true,
        recordedAt: staleIso,
        receivedAt: staleIso,
      },
    ],
    [
      "22222222-2222-4222-8222-222222222206",
      {
        ambulanceId: "22222222-2222-4222-8222-222222222206",
        lat: 18.552,
        lng: 73.801,
        accuracyMeters: 20,
        source: "SIMULATOR",
        isSimulated: true,
        recordedAt: nowIso,
        receivedAt: nowIso,
      },
    ],
  ]);

  return {
    providers,
    ambulances,
    driverLinks,
    locations,
    bookings: new Map(),
    assignments: new Map(),
    events: [],
    nextEventId: 1,
    idempotencyIndex: new Map(),
  };
}

const globalForStore = globalThis as unknown as {
  __smartAmbulanceStore?: DemoStoreState;
};

export function getStore(): DemoStoreState {
  if (!globalForStore.__smartAmbulanceStore) {
    globalForStore.__smartAmbulanceStore = createInitialState();
  }
  return globalForStore.__smartAmbulanceStore;
}

export function resetStore(): DemoStoreState {
  globalForStore.__smartAmbulanceStore = createInitialState();
  return globalForStore.__smartAmbulanceStore;
}

export function getRoutingProvider(): RoutingProvider {
  const cfg = getServerConfig();
  if (cfg.ROUTES_PROVIDER === "google") {
    return new GoogleRoutesProvider(cfg.GOOGLE_MAPS_ROUTES_API_KEY);
  }
  return new MockRoutingProvider();
}

function appendEvent(
  store: DemoStoreState,
  params: {
    bookingId: string;
    actorId: string | null;
    actorRole: AppRole | "SYSTEM";
    eventType: string;
    fromStatus: BookingStatus | null;
    toStatus: BookingStatus | null;
    metadata?: Record<string, unknown>;
  }
) {
  store.events.push({
    id: store.nextEventId++,
    bookingId: params.bookingId,
    actorId: params.actorId,
    actorRole: params.actorRole,
    eventType: params.eventType,
    fromStatus: params.fromStatus,
    toStatus: params.toStatus,
    metadata: params.metadata ?? {},
    createdAt: new Date().toISOString(),
  });
}

export function createBookingInStore(params: {
  requesterId: string;
  pickup: LatLng;
  pickupLabel: string;
  contactPhone: string;
  pickupInstructions?: string | null;
  idempotencyKey?: string;
}) {
  const store = getStore();
  if (params.idempotencyKey) {
    const existingId = store.idempotencyIndex.get(
      `${params.requesterId}:${params.idempotencyKey}`
    );
    if (existingId) {
      const existing = store.bookings.get(existingId);
      if (existing) return { booking: existing, deduplicated: true };
    }
  }

  const now = new Date().toISOString();
  const booking: Booking = {
    id: crypto.randomUUID(),
    requesterId: params.requesterId,
    pickupLat: params.pickup.lat,
    pickupLng: params.pickup.lng,
    pickupLabel: params.pickupLabel,
    contactPhone: params.contactPhone,
    pickupInstructions: params.pickupInstructions ?? null,
    status: "REQUESTED",
    idempotencyKey: params.idempotencyKey ?? null,
    isDemo: true,
    createdAt: now,
    updatedAt: now,
    cancelledAt: null,
    completedAt: null,
  };

  store.bookings.set(booking.id, booking);
  if (params.idempotencyKey) {
    store.idempotencyIndex.set(
      `${params.requesterId}:${params.idempotencyKey}`,
      booking.id
    );
  }

  appendEvent(store, {
    bookingId: booking.id,
    actorId: params.requesterId,
    actorRole: "PATIENT",
    eventType: "BOOKING_CREATED",
    fromStatus: null,
    toStatus: "REQUESTED",
  });

  return { booking, deduplicated: false };
}

export async function recommendForBooking(params: {
  bookingId: string;
  requiredCapability: "BLS" | "ALS" | "ANY_VERIFIED";
  serviceRadiusKm?: number;
}) {
  const store = getStore();
  const cfg = getServerConfig();
  const booking = store.bookings.get(params.bookingId);
  if (!booking) {
    return { error: "Booking not found", status: 404 as const };
  }

  // Move REQUESTED -> UNDER_REVIEW when dispatcher opens/reviews
  if (booking.status === "REQUESTED") {
    booking.status = "UNDER_REVIEW";
    booking.updatedAt = new Date().toISOString();
    appendEvent(store, {
      bookingId: booking.id,
      actorId: null,
      actorRole: "DISPATCHER",
      eventType: "DISPATCHER_REVIEW_STARTED",
      fromStatus: "REQUESTED",
      toStatus: "UNDER_REVIEW",
    });
  }

  // Refresh fresh simulated vehicles' timestamps slightly if they were fresh on seed,
  // keeping DEMO-AMB-05 intentionally stale unless its driver updates it.
  const result = await rankEligibleAmbulances({
    pickup: { lat: booking.pickupLat, lng: booking.pickupLng },
    requiredCapability: params.requiredCapability,
    serviceRadiusKm: params.serviceRadiusKm ?? cfg.DEMO_SERVICE_RADIUS_KM,
    staleSeconds: cfg.LOCATION_STALE_SECONDS,
    providers: store.providers,
    ambulances: store.ambulances,
    driverLinks: store.driverLinks,
    locations: store.locations,
    activeAssignments: Array.from(store.assignments.values()),
    routingProvider: getRoutingProvider(),
  });

  return {
    status: 200 as const,
    data: {
      bookingId: booking.id,
      candidates: result.candidates,
      excluded: result.excluded,
      noEligibleVehicleReason: result.noEligibleVehicleReason,
      generatedAt: new Date().toISOString(),
    },
  };
}

export function assignAmbulanceInStore(params: {
  bookingId: string;
  ambulanceId: string;
  dispatcherId: string;
  note?: string;
}) {
  const store = getStore();
  const cfg = getServerConfig();
  const booking = store.bookings.get(params.bookingId);
  if (!booking) {
    return { ok: false as const, status: 404 as const, error: "Booking not found" };
  }

  if (booking.status !== "REQUESTED" && booking.status !== "UNDER_REVIEW") {
    return {
      ok: false as const,
      status: 409 as const,
      error: `Booking is in status ${booking.status} and cannot be assigned`,
    };
  }

  const existingActiveForBooking = Array.from(store.assignments.values()).find(
    (a) =>
      a.bookingId === params.bookingId &&
      (a.status === "OFFERED" || a.status === "ACCEPTED")
  );
  if (existingActiveForBooking) {
    return {
      ok: false as const,
      status: 409 as const,
      error: "Booking already has an active assignment",
    };
  }

  const ambulance = store.ambulances.find((a) => a.id === params.ambulanceId);
  if (!ambulance || !ambulance.isActive || ambulance.availability !== "AVAILABLE") {
    return {
      ok: false as const,
      status: 409 as const,
      error: "Ambulance is not available for assignment",
    };
  }

  const existingActiveForAmb = Array.from(store.assignments.values()).find(
    (a) =>
      a.ambulanceId === params.ambulanceId &&
      (a.status === "OFFERED" || a.status === "ACCEPTED")
  );
  if (existingActiveForAmb) {
    return {
      ok: false as const,
      status: 409 as const,
      error: "Ambulance already has an active assignment",
    };
  }

  const provider = store.providers.find((p) => p.id === ambulance.providerId);
  if (!provider || provider.status !== "VERIFIED") {
    return {
      ok: false as const,
      status: 409 as const,
      error: "Provider is not verified",
    };
  }

  const driverLink = store.driverLinks.find(
    (l) => l.ambulanceId === ambulance.id && l.endedAt === null && l.isOnDuty
  );
  if (!driverLink) {
    return {
      ok: false as const,
      status: 409 as const,
      error: "No on-duty driver linked to this ambulance",
    };
  }

  const loc = store.locations.get(ambulance.id);
  if (!loc || !isLocationFresh(loc.recordedAt, cfg.LOCATION_STALE_SECONDS)) {
    return {
      ok: false as const,
      status: 409 as const,
      error: "Ambulance location is missing or stale",
    };
  }

  const now = new Date().toISOString();
  const assignment: Assignment = {
    id: crypto.randomUUID(),
    bookingId: booking.id,
    ambulanceId: ambulance.id,
    driverId: driverLink.driverId,
    status: "OFFERED",
    assignedBy: params.dispatcherId,
    offeredAt: now,
    respondedAt: null,
    endedAt: null,
    declineReasonCode: null,
  };

  const prevStatus = booking.status;
  store.assignments.set(assignment.id, assignment);
  ambulance.availability = "ASSIGNED";
  booking.status = "ASSIGNED";
  booking.updatedAt = now;

  appendEvent(store, {
    bookingId: booking.id,
    actorId: params.dispatcherId,
    actorRole: "DISPATCHER",
    eventType: "ASSIGNMENT_OFFERED",
    fromStatus: prevStatus,
    toStatus: "ASSIGNED",
    metadata: {
      ambulanceId: ambulance.id,
      vehicleLabel: ambulance.vehicleLabel,
      assignmentId: assignment.id,
      note: params.note ?? "",
    },
  });

  return { ok: true as const, assignment, booking };
}

export function respondToAssignmentInStore(params: {
  assignmentId: string;
  driverId: string;
  decision: "ACCEPT" | "DECLINE";
  reasonCode?: DeclineReasonCode;
}) {
  const store = getStore();
  const assignment = store.assignments.get(params.assignmentId);
  if (!assignment) {
    return { ok: false as const, status: 404 as const, error: "Assignment not found" };
  }
  if (assignment.driverId !== params.driverId) {
    return {
      ok: false as const,
      status: 403 as const,
      error: "Driver is not linked to this assignment",
    };
  }
  if (assignment.status !== "OFFERED") {
    return {
      ok: false as const,
      status: 409 as const,
      error: `Assignment is already ${assignment.status}`,
    };
  }

  const booking = store.bookings.get(assignment.bookingId);
  const ambulance = store.ambulances.find((a) => a.id === assignment.ambulanceId);
  if (!booking || !ambulance) {
    return { ok: false as const, status: 404 as const, error: "Related booking or vehicle missing" };
  }

  const now = new Date().toISOString();
  assignment.respondedAt = now;

  if (params.decision === "ACCEPT") {
    assignment.status = "ACCEPTED";
    const prev = booking.status;
    booking.status = "ACCEPTED";
    booking.updatedAt = now;
    appendEvent(store, {
      bookingId: booking.id,
      actorId: params.driverId,
      actorRole: "DRIVER",
      eventType: "ASSIGNMENT_ACCEPTED",
      fromStatus: prev,
      toStatus: "ACCEPTED",
      metadata: { assignmentId: assignment.id, vehicleLabel: ambulance.vehicleLabel },
    });
    return { ok: true as const, assignment, booking };
  }

  // DECLINE: return booking to UNDER_REVIEW and release vehicle
  assignment.status = "DECLINED";
  assignment.endedAt = now;
  assignment.declineReasonCode = params.reasonCode ?? "OTHER_OPERATIONAL";
  if (ambulance.availability === "ASSIGNED") {
    ambulance.availability = "AVAILABLE";
  }
  const prev = booking.status;
  booking.status = "UNDER_REVIEW";
  booking.updatedAt = now;

  appendEvent(store, {
    bookingId: booking.id,
    actorId: params.driverId,
    actorRole: "DRIVER",
    eventType: "ASSIGNMENT_DECLINED",
    fromStatus: prev,
    toStatus: "UNDER_REVIEW",
    metadata: {
      assignmentId: assignment.id,
      vehicleLabel: ambulance.vehicleLabel,
      reasonCode: assignment.declineReasonCode,
    },
  });

  return { ok: true as const, assignment, booking };
}

export function updateBookingStatusInStore(params: {
  bookingId: string;
  actorId: string;
  actorRole: AppRole;
  toStatus: BookingStatus;
  reasonCode?: string | null;
}) {
  const store = getStore();
  const booking = store.bookings.get(params.bookingId);
  if (!booking) {
    return { ok: false as const, status: 404 as const, error: "Booking not found" };
  }

  if (params.actorRole === "PATIENT" && booking.requesterId !== params.actorId) {
    return { ok: false as const, status: 403 as const, error: "Forbidden" };
  }

  const activeAssignment = Array.from(store.assignments.values()).find(
    (a) =>
      a.bookingId === booking.id &&
      (a.status === "OFFERED" || a.status === "ACCEPTED")
  );

  if (params.actorRole === "DRIVER") {
    if (!activeAssignment || activeAssignment.driverId !== params.actorId) {
      return {
        ok: false as const,
        status: 403 as const,
        error: "Only the assigned driver can update this booking",
      };
    }
  }

  if (!canTransitionBookingStatus(booking.status, params.toStatus, params.actorRole)) {
    return {
      ok: false as const,
      status: 400 as const,
      error: `Invalid transition from ${booking.status} to ${params.toStatus} for ${params.actorRole}`,
    };
  }

  const now = new Date().toISOString();
  const prev = booking.status;
  booking.status = params.toStatus;
  booking.updatedAt = now;

  if (params.toStatus === "COMPLETED") {
    booking.completedAt = now;
    if (activeAssignment) {
      activeAssignment.status = "COMPLETED";
      activeAssignment.endedAt = now;
      const amb = store.ambulances.find((a) => a.id === activeAssignment.ambulanceId);
      if (amb) amb.availability = "UNAVAILABLE"; // Driver explicitly marks AVAILABLE when ready
    }
  } else if (
    params.toStatus === "CANCELLED" ||
    params.toStatus === "UNFULFILLED" ||
    params.toStatus === "UNDER_REVIEW"
  ) {
    if (params.toStatus === "CANCELLED") booking.cancelledAt = now;
    if (activeAssignment) {
      activeAssignment.status = "WITHDRAWN";
      activeAssignment.endedAt = now;
      const amb = store.ambulances.find((a) => a.id === activeAssignment.ambulanceId);
      if (amb && amb.availability === "ASSIGNED") {
        amb.availability = "AVAILABLE";
      }
    }
  }

  appendEvent(store, {
    bookingId: booking.id,
    actorId: params.actorId,
    actorRole: params.actorRole,
    eventType: `STATUS_${params.toStatus}`,
    fromStatus: prev,
    toStatus: params.toStatus,
    metadata: params.reasonCode ? { reasonCode: params.reasonCode } : {},
  });

  return { ok: true as const, booking };
}

export function updateAmbulanceLocationInStore(params: {
  ambulanceId: string;
  driverId: string;
  lat: number;
  lng: number;
  accuracyMeters: number | null;
  source: LocationSource;
  recordedAt?: string;
}) {
  const store = getStore();
  const link = store.driverLinks.find(
    (l) =>
      l.ambulanceId === params.ambulanceId &&
      l.driverId === params.driverId &&
      l.endedAt === null
  );
  if (!link) {
    return {
      ok: false as const,
      status: 403 as const,
      error: "Driver is not linked to this ambulance",
    };
  }

  const now = new Date().toISOString();
  const recordedAt = params.recordedAt ?? now;
  const existing = store.locations.get(params.ambulanceId);
  if (existing && Date.parse(recordedAt) < Date.parse(existing.recordedAt)) {
    return {
      ok: false as const,
      status: 400 as const,
      error: "Out-of-order location timestamp rejected",
    };
  }

  const updated: AmbulanceLocation = {
    ambulanceId: params.ambulanceId,
    lat: params.lat,
    lng: params.lng,
    accuracyMeters: params.accuracyMeters,
    source: params.source,
    isSimulated: params.source === "SIMULATOR",
    recordedAt,
    receivedAt: now,
  };
  store.locations.set(params.ambulanceId, updated);
  return { ok: true as const, location: updated };
}

export function updateAmbulanceAvailabilityInStore(params: {
  ambulanceId: string;
  actorId: string;
  actorRole: AppRole;
  availability: Exclude<AmbulanceAvailability, "ASSIGNED">;
}) {
  const store = getStore();
  const ambulance = store.ambulances.find((a) => a.id === params.ambulanceId);
  if (!ambulance) {
    return { ok: false as const, status: 404 as const, error: "Ambulance not found" };
  }

  if (params.actorRole === "DRIVER") {
    const link = store.driverLinks.find(
      (l) =>
        l.ambulanceId === params.ambulanceId &&
        l.driverId === params.actorId &&
        l.endedAt === null
    );
    if (!link) {
      return { ok: false as const, status: 403 as const, error: "Not linked to this vehicle" };
    }
  }

  const hasActiveAssignment = Array.from(store.assignments.values()).some(
    (a) =>
      a.ambulanceId === params.ambulanceId &&
      (a.status === "OFFERED" || a.status === "ACCEPTED")
  );
  if (hasActiveAssignment) {
    return {
      ok: false as const,
      status: 409 as const,
      error: "Cannot change availability while an active assignment exists",
    };
  }

  ambulance.availability = params.availability;
  return { ok: true as const, ambulance };
}

export function adminUpdateProviderStatus(providerId: string, status: ProviderStatus) {
  const store = getStore();
  const provider = store.providers.find((p) => p.id === providerId);
  if (!provider) return null;
  provider.status = status;
  return provider;
}
