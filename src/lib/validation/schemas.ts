import { z } from "zod";

export const latLngSchema = z.object({
  lat: z.number().min(-90, "Latitude must be >= -90").max(90, "Latitude must be <= 90"),
  lng: z.number().min(-180, "Longitude must be >= -180").max(180, "Longitude must be <= 180"),
});

export const createBookingSchema = z.object({
  pickup: latLngSchema,
  pickupLabel: z
    .string()
    .trim()
    .min(2, "Pickup label must be at least 2 characters")
    .max(160, "Pickup label must be 160 characters or fewer"),
  contactPhone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\-\s]{7,20}$/, "Enter a valid contact phone number"),
  pickupInstructions: z
    .string()
    .trim()
    .max(240, "Pickup instructions must be 240 characters or fewer")
    .optional()
    .nullable(),
  idempotencyKey: z.string().trim().min(4).max(120).optional(),
});

export const recommendVehiclesSchema = z.object({
  requiredCapability: z.enum(["BLS", "ALS", "ANY_VERIFIED"]).default("ANY_VERIFIED"),
  serviceRadiusKm: z.number().positive().max(100).optional(),
});

export const assignVehicleSchema = z.object({
  ambulanceId: z.string().min(1, "ambulanceId is required"),
  dispatcherNote: z.string().trim().max(240).optional(),
});

export const driverResponseSchema = z.discriminatedUnion("decision", [
  z.object({
    decision: z.literal("ACCEPT"),
  }),
  z.object({
    decision: z.literal("DECLINE"),
    reasonCode: z.enum([
      "VEHICLE_ISSUE",
      "SHIFT_ENDING",
      "TRAFFIC_BLOCKED",
      "EQUIPMENT_UNAVAILABLE",
      "OTHER_OPERATIONAL",
    ]),
  }),
]);

export const locationUpdateSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  accuracyMeters: z.number().min(0).max(5000).nullable().optional(),
  source: z.enum(["BROWSER_GPS", "SIMULATOR"]),
  recordedAt: z.string().datetime({ offset: true }).optional(),
});

export const availabilityUpdateSchema = z.object({
  availability: z.enum(["AVAILABLE", "UNAVAILABLE", "OUT_OF_SERVICE"]),
});

export const bookingStatusUpdateSchema = z.object({
  status: z.enum([
    "UNDER_REVIEW",
    "EN_ROUTE",
    "ARRIVED",
    "TRANSPORTING",
    "COMPLETED",
    "CANCELLED",
    "UNFULFILLED",
  ]),
  reasonCode: z.string().trim().max(80).nullable().optional(),
});
