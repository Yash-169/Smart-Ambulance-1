export type AppRole = "PATIENT" | "DRIVER" | "DISPATCHER" | "ADMIN";

export type ProviderStatus = "PENDING" | "VERIFIED" | "SUSPENDED";

export type AmbulanceCategory = "BLS" | "ALS" | "PTV";

export type AmbulanceAvailability =
  | "AVAILABLE"
  | "UNAVAILABLE"
  | "ASSIGNED"
  | "OUT_OF_SERVICE";

export type BookingStatus =
  | "REQUESTED"
  | "UNDER_REVIEW"
  | "ASSIGNED"
  | "ACCEPTED"
  | "EN_ROUTE"
  | "ARRIVED"
  | "TRANSPORTING"
  | "COMPLETED"
  | "CANCELLED"
  | "UNFULFILLED";

export type AssignmentStatus =
  | "OFFERED"
  | "ACCEPTED"
  | "DECLINED"
  | "EXPIRED"
  | "WITHDRAWN"
  | "COMPLETED";

export type LocationSource = "BROWSER_GPS" | "SIMULATOR";

export type RequiredCapability = "BLS" | "ALS" | "ANY_VERIFIED";

export type DeclineReasonCode =
  | "VEHICLE_ISSUE"
  | "SHIFT_ENDING"
  | "TRAFFIC_BLOCKED"
  | "EQUIPMENT_UNAVAILABLE"
  | "OTHER_OPERATIONAL";

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Provider {
  id: string;
  name: string;
  status: ProviderStatus;
  serviceAreaLabel: string;
  isDemo: boolean;
}

export interface Ambulance {
  id: string;
  providerId: string;
  vehicleLabel: string;
  category: AmbulanceCategory;
  capabilities: Record<string, boolean>;
  availability: AmbulanceAvailability;
  isActive: boolean;
  isDemo: boolean;
}

export interface DriverVehicleLink {
  id: string;
  driverId: string;
  driverName: string;
  ambulanceId: string;
  isOnDuty: boolean;
  endedAt: string | null;
}

export interface AmbulanceLocation {
  ambulanceId: string;
  lat: number;
  lng: number;
  accuracyMeters: number | null;
  source: LocationSource;
  isSimulated: boolean;
  recordedAt: string;
  receivedAt: string;
}

export interface Booking {
  id: string;
  requesterId: string;
  pickupLat: number;
  pickupLng: number;
  pickupLabel: string;
  contactPhone: string;
  pickupInstructions: string | null;
  status: BookingStatus;
  idempotencyKey: string | null;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
  completedAt: string | null;
}

export interface Assignment {
  id: string;
  bookingId: string;
  ambulanceId: string;
  driverId: string;
  status: AssignmentStatus;
  assignedBy: string;
  offeredAt: string;
  respondedAt: string | null;
  endedAt: string | null;
  declineReasonCode: DeclineReasonCode | null;
}

export interface BookingEvent {
  id: number;
  bookingId: string;
  actorId: string | null;
  actorRole: AppRole | "SYSTEM";
  eventType: string;
  fromStatus: BookingStatus | null;
  toStatus: BookingStatus | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export type EtaSource = "MOCK" | "GOOGLE_ROUTES" | "UNAVAILABLE";

export interface RouteResult {
  distanceMeters: number;
  durationSeconds: number | null;
  polyline: LatLng[];
  source: EtaSource;
  isSimulated: boolean;
  generatedAt: string;
  warning?: string;
}

export interface CandidateRecommendation {
  ambulanceId: string;
  vehicleLabel: string;
  providerName: string;
  category: AmbulanceCategory;
  distanceMeters: number;
  etaSeconds: number | null;
  etaSource: EtaSource;
  isSimulated: boolean;
  locationUpdatedAt: string;
  locationSource: LocationSource;
  eligibleReasons: string[];
  warnings: string[];
  routePolyline: LatLng[];
}
