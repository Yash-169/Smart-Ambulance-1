import type { AmbulanceAvailability, BookingStatus, ProviderStatus } from "@/types/domain";

const BOOKING_STYLES: Record<BookingStatus, string> = {
  REQUESTED: "bg-sky-100 text-sky-800 border-sky-200",
  UNDER_REVIEW: "bg-indigo-100 text-indigo-800 border-indigo-200",
  ASSIGNED: "bg-amber-100 text-amber-900 border-amber-200",
  ACCEPTED: "bg-teal-100 text-teal-800 border-teal-200",
  EN_ROUTE: "bg-blue-100 text-blue-900 border-blue-200",
  ARRIVED: "bg-purple-100 text-purple-900 border-purple-200",
  TRANSPORTING: "bg-emerald-100 text-emerald-900 border-emerald-200",
  COMPLETED: "bg-slate-200 text-slate-800 border-slate-300",
  CANCELLED: "bg-rose-100 text-rose-800 border-rose-200",
  UNFULFILLED: "bg-orange-100 text-orange-900 border-orange-200",
};

const AVAIL_STYLES: Record<AmbulanceAvailability, string> = {
  AVAILABLE: "bg-emerald-100 text-emerald-800 border-emerald-200",
  UNAVAILABLE: "bg-slate-100 text-slate-700 border-slate-200",
  ASSIGNED: "bg-amber-100 text-amber-900 border-amber-200",
  OUT_OF_SERVICE: "bg-rose-100 text-rose-800 border-rose-200",
};

const PROVIDER_STYLES: Record<ProviderStatus, string> = {
  VERIFIED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  SUSPENDED: "bg-rose-100 text-rose-800 border-rose-200",
};

export function StatusBadge({
  status,
  kind = "booking",
}: {
  status: string;
  kind?: "booking" | "availability" | "provider";
}) {
  let cls = "bg-slate-100 text-slate-700 border-slate-200";
  if (kind === "booking" && status in BOOKING_STYLES) {
    cls = BOOKING_STYLES[status as BookingStatus];
  } else if (kind === "availability" && status in AVAIL_STYLES) {
    cls = AVAIL_STYLES[status as AmbulanceAvailability];
  } else if (kind === "provider" && status in PROVIDER_STYLES) {
    cls = PROVIDER_STYLES[status as ProviderStatus];
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
