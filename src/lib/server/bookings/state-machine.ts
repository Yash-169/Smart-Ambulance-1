import type { AppRole, BookingStatus } from "@/types/domain";

const DRIVER_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  REQUESTED: [],
  UNDER_REVIEW: [],
  ASSIGNED: [], // Driver must ACCEPT assignment first
  ACCEPTED: ["EN_ROUTE"],
  EN_ROUTE: ["ARRIVED"],
  ARRIVED: ["TRANSPORTING"],
  TRANSPORTING: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
  UNFULFILLED: [],
};

const DISPATCHER_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  REQUESTED: ["UNDER_REVIEW", "CANCELLED", "UNFULFILLED"],
  UNDER_REVIEW: ["CANCELLED", "UNFULFILLED"],
  ASSIGNED: ["UNDER_REVIEW", "CANCELLED", "UNFULFILLED"],
  ACCEPTED: ["UNDER_REVIEW", "EN_ROUTE", "CANCELLED"],
  EN_ROUTE: ["ARRIVED", "CANCELLED"],
  ARRIVED: ["TRANSPORTING", "CANCELLED"],
  TRANSPORTING: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
  UNFULFILLED: [],
};

const PATIENT_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  REQUESTED: ["CANCELLED"],
  UNDER_REVIEW: ["CANCELLED"],
  ASSIGNED: ["CANCELLED"],
  ACCEPTED: ["CANCELLED"],
  EN_ROUTE: [], // After dispatch/en-route, dispatcher handles cancellation
  ARRIVED: [],
  TRANSPORTING: [],
  COMPLETED: [],
  CANCELLED: [],
  UNFULFILLED: [],
};

export function canTransitionBookingStatus(
  from: BookingStatus,
  to: BookingStatus,
  role: AppRole
): boolean {
  if (role === "DRIVER") {
    return DRIVER_TRANSITIONS[from]?.includes(to) ?? false;
  }
  if (role === "DISPATCHER" || role === "ADMIN") {
    return DISPATCHER_TRANSITIONS[from]?.includes(to) ?? false;
  }
  if (role === "PATIENT") {
    return PATIENT_TRANSITIONS[from]?.includes(to) ?? false;
  }
  return false;
}

export function getNextDriverStatus(current: BookingStatus): BookingStatus | null {
  const next = DRIVER_TRANSITIONS[current];
  return next && next.length > 0 ? next[0] : null;
}
