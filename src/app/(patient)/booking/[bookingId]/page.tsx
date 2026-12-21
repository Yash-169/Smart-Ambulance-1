"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { BookingTimeline } from "@/components/BookingTimeline";
import { PuneDemoMap, type MapMarker } from "@/components/map/PuneDemoMap";
import type { Booking, BookingEvent, LatLng } from "@/types/domain";

interface BookingDetailResponse {
  booking: Booking;
  assignedVehicle: {
    ambulanceId: string;
    vehicleLabel: string;
    category: string;
    providerName: string;
    location: {
      lat: number;
      lng: number;
      recordedAt: string;
      source: string;
      isSimulated: boolean;
      isStale: boolean;
    } | null;
    route: {
      distanceMeters: number;
      durationSeconds: number | null;
      source: string;
      isSimulated: boolean;
      polyline: LatLng[];
      generatedAt: string;
      warning?: string;
    } | null;
  } | null;
  events: BookingEvent[];
}

export default function PatientBookingTrackingPage() {
  const params = useParams<{ bookingId: string }>();
  const [data, setData] = useState<BookingDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchDetail = useCallback(async () => {
    try {
      const res = await fetch(`/api/bookings/${params.bookingId}`, {
        headers: { "x-demo-role": "PATIENT" },
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Unable to load booking");
        return;
      }
      setData(json);
      setError(null);
    } catch {
      setError("Connection error — retrying canonical state refresh.");
    }
  }, [params.bookingId]);

  useEffect(() => {
    fetchDetail();
    const timer = setInterval(fetchDetail, 4000);
    return () => clearInterval(timer);
  }, [fetchDetail]);

  async function handleCancel() {
    setCancelling(true);
    await fetch(`/api/bookings/${params.bookingId}/status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-demo-role": "PATIENT",
      },
      body: JSON.stringify({ status: "CANCELLED", reasonCode: "PATIENT_CANCELLED" }),
    });
    await fetchDetail();
    setCancelling(false);
  }

  if (error && !data) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-slate-600">Loading booking details...</p>;
  }

  const { booking, assignedVehicle, events } = data;
  const markers: MapMarker[] = [
    {
      id: "pickup",
      label: "Pickup",
      lat: booking.pickupLat,
      lng: booking.pickupLng,
      kind: "pickup",
    },
  ];
  if (assignedVehicle?.location) {
    markers.push({
      id: assignedVehicle.ambulanceId,
      label: assignedVehicle.vehicleLabel,
      lat: assignedVehicle.location.lat,
      lng: assignedVehicle.location.lng,
      kind: assignedVehicle.location.isStale
        ? "ambulance_stale"
        : "ambulance_available",
      isSimulated: assignedVehicle.location.isSimulated,
    });
  }

  const canCancel = ["REQUESTED", "UNDER_REVIEW", "ASSIGNED", "ACCEPTED"].includes(
    booking.status
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-slate-900">
              Booking {booking.id.slice(0, 8)}
            </h1>
            <StatusBadge status={booking.status} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Pickup: {booking.pickupLabel}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchDetail}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </button>
          {canCancel && (
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancel}
              className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
            >
              Cancel Request
            </button>
          )}
          <Link
            href="/dispatcher"
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Open Dispatcher View →
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <PuneDemoMap
            markers={markers}
            polyline={assignedVehicle?.route?.polyline ?? []}
            title="Assigned Ambulance Tracking (Demo)"
          />

          {assignedVehicle ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Assigned Vehicle: {assignedVehicle.vehicleLabel} (
                  {assignedVehicle.category})
                </h2>
                <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                  {assignedVehicle.location?.isSimulated
                    ? "SIMULATED LOCATION"
                    : "BROWSER GPS"}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Operator: {assignedVehicle.providerName}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-xs text-slate-500">Estimated Arrival</div>
                  <div className="mt-0.5 text-base font-bold text-slate-900">
                    {assignedVehicle.route?.durationSeconds != null
                      ? `~${Math.ceil(assignedVehicle.route.durationSeconds / 60)} min`
                      : "ETA unavailable"}
                  </div>
                  <div className="text-[11px] font-medium text-amber-800">
                    Source: {assignedVehicle.route?.source ?? "UNAVAILABLE"}
                    {assignedVehicle.route?.isSimulated ? " (SIMULATED ETA)" : ""}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-xs text-slate-500">Route Distance</div>
                  <div className="mt-0.5 text-base font-bold text-slate-900">
                    {assignedVehicle.route
                      ? `${(assignedVehicle.route.distanceMeters / 1000).toFixed(1)} km`
                      : "—"}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-xs text-slate-500">Last Location Update</div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900">
                    {assignedVehicle.location
                      ? new Date(assignedVehicle.location.recordedAt).toLocaleTimeString()
                      : "Unavailable"}
                  </div>
                  {assignedVehicle.location?.isStale && (
                    <div className="text-[11px] font-semibold text-rose-700">
                      STALE LOCATION
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
              Waiting for dispatcher review and vehicle assignment. No fleet
              positions are shown until a vehicle is assigned to your request.
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Status Timeline
          </h2>
          <BookingTimeline events={events} />
        </div>
      </div>
    </div>
  );
}
