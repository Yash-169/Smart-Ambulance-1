"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, RotateCcw } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { PuneDemoMap, type MapMarker } from "@/components/map/PuneDemoMap";
import type {
  Ambulance,
  AmbulanceLocation,
  Booking,
  CandidateRecommendation,
  ProviderStatus,
  RequiredCapability,
} from "@/types/domain";

interface FleetItem extends Ambulance {
  providerName: string;
  providerStatus: ProviderStatus;
  driverId: string | null;
  driverName: string | null;
  driverOnDuty: boolean;
  location: AmbulanceLocation | null;
  isLocationStale: boolean;
}

interface OverviewResponse {
  summary: {
    totalBookings: number;
    awaitingAction: number;
    activeTrips: number;
    availableVehicles: number;
  };
  bookings: Booking[];
  fleet: FleetItem[];
  generatedAt: string;
}

export default function DispatcherDashboardPage() {
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [capability, setCapability] = useState<RequiredCapability>("ANY_VERIFIED");
  const [candidates, setCandidates] = useState<CandidateRecommendation[]>([]);
  const [excluded, setExcluded] = useState<
    Array<{ vehicleLabel: string; reasons: string[] }>
  >([]);
  const [noEligibleReason, setNoEligibleReason] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/dispatch/overview", {
      headers: { "x-demo-role": "DISPATCHER" },
      cache: "no-store",
    });
    if (res.ok) {
      const json: OverviewResponse = await res.json();
      setOverview(json);
      if (!selectedBookingId && json.bookings.length > 0) {
        setSelectedBookingId(json.bookings[0].id);
      }
    }
  }, [selectedBookingId]);

  useEffect(() => {
    loadOverview();
    const t = setInterval(loadOverview, 5000);
    return () => clearInterval(t);
  }, [loadOverview]);

  async function handleRecommend(bookingId: string) {
    setActionMsg(null);
    const res = await fetch(`/api/bookings/${bookingId}/recommend`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-demo-role": "DISPATCHER",
      },
      body: JSON.stringify({ requiredCapability: capability }),
    });
    const json = await res.json();
    if (res.ok) {
      setCandidates(json.candidates);
      setExcluded(json.excluded);
      setNoEligibleReason(json.noEligibleVehicleReason);
      await loadOverview();
    } else {
      setActionMsg(json.error ?? "Failed to get recommendations");
    }
  }

  async function handleAssign(bookingId: string, ambulanceId: string) {
    setActionMsg(null);
    const res = await fetch(`/api/bookings/${bookingId}/assign`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-demo-role": "DISPATCHER",
      },
      body: JSON.stringify({
        ambulanceId,
        dispatcherNote: "Assigned via Dispatcher Console",
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setActionMsg("Assignment offered to driver.");
      setCandidates([]);
      await loadOverview();
    } else {
      setActionMsg(`Conflict/Error: ${json.error}`);
    }
  }

  async function handleResetDemo() {
    await fetch("/api/demo/reset", {
      method: "POST",
      headers: { "x-demo-role": "DISPATCHER" },
    });
    setSelectedBookingId(null);
    setCandidates([]);
    setExcluded([]);
    setNoEligibleReason(null);
    setActionMsg("Demo data reset to initial Pune seed state.");
    await loadOverview();
  }

  const selectedBooking =
    overview?.bookings.find((b) => b.id === selectedBookingId) ?? null;

  const markers: MapMarker[] = [];
  if (selectedBooking) {
    markers.push({
      id: selectedBooking.id,
      label: "Pickup",
      lat: selectedBooking.pickupLat,
      lng: selectedBooking.pickupLng,
      kind: "pickup",
    });
  }
  for (const f of overview?.fleet ?? []) {
    if (!f.location) continue;
    const isEligible =
      f.availability === "AVAILABLE" &&
      f.providerStatus === "VERIFIED" &&
      !f.isLocationStale &&
      f.driverOnDuty;
    markers.push({
      id: f.id,
      label: f.vehicleLabel,
      lat: f.location.lat,
      lng: f.location.lng,
      kind:
        f.availability === "ASSIGNED"
          ? "ambulance_busy"
          : isEligible
            ? "ambulance_available"
            : "ambulance_stale",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Dispatcher Operations Console
          </h1>
          <p className="text-sm text-slate-600">
            Verify eligibility, inspect freshness, and confirm atomic vehicle
            assignments.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Demo Seed
          </button>
        </div>
      </div>

      {overview && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Total Requests</div>
            <div className="text-2xl font-bold">{overview.summary.totalBookings}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Awaiting Assignment</div>
            <div className="text-2xl font-bold text-blue-700">
              {overview.summary.awaitingAction}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Active Trips</div>
            <div className="text-2xl font-bold text-amber-700">
              {overview.summary.activeTrips}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Eligible Available Fleet</div>
            <div className="text-2xl font-bold text-emerald-700">
              {overview.summary.availableVehicles}
            </div>
          </div>
        </div>
      )}

      {actionMsg && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-900">
          {actionMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Request Queue */}
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Incoming Requests
          </h2>
          {!overview || overview.bookings.length === 0 ? (
            <p className="text-sm text-slate-500">
              No requests yet. Create one in Patient Request.
            </p>
          ) : (
            <ul className="space-y-2">
              {overview.bookings.map((b) => (
                <li key={b.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedBookingId(b.id)}
                    className={`w-full rounded-lg border p-3 text-left transition ${
                      selectedBookingId === b.id
                        ? "border-blue-600 bg-blue-50/50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-slate-500">
                        {b.id.slice(0, 8)}
                      </span>
                      <StatusBadge status={b.status} />
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">
                      {b.pickupLabel}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      Contact: {b.contactPhone} ·{" "}
                      {new Date(b.createdAt).toLocaleTimeString()}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Matching & Map */}
        <div className="space-y-4 lg:col-span-2">
          <PuneDemoMap markers={markers} title="Dispatcher Fleet & Request Map" />

          {selectedBooking && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Match Vehicle for {selectedBooking.pickupLabel}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Dispatcher selects required capability; system filters
                    ineligible/stale vehicles first.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Required capability"
                    value={capability}
                    onChange={(e) =>
                      setCapability(e.target.value as RequiredCapability)
                    }
                    className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                  >
                    <option value="ANY_VERIFIED">Any Verified</option>
                    <option value="BLS">BLS Only</option>
                    <option value="ALS">ALS Only</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleRecommend(selectedBooking.id)}
                    className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Recommend Vehicles
                  </button>
                </div>
              </div>

              {noEligibleReason && (
                <div className="mt-3 rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-900">
                  {noEligibleReason}
                </div>
              )}

              {candidates.length > 0 && (
                <div className="mt-4 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Eligible Ranked Candidates
                  </h3>
                  {candidates.map((c, idx) => (
                    <div
                      key={c.ambulanceId}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50/40 p-3"
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-900">
                          #{idx + 1} {c.vehicleLabel} ({c.category}) ·{" "}
                          {c.providerName}
                        </div>
                        <div className="text-xs text-slate-600">
                          ETA:{" "}
                          {c.etaSeconds != null
                            ? `~${Math.ceil(c.etaSeconds / 60)} min`
                            : "Unavailable"}{" "}
                          ({c.etaSource}) · Distance:{" "}
                          {(c.distanceMeters / 1000).toFixed(1)} km
                        </div>
                        <div className="mt-1 text-[11px] text-emerald-800">
                          {c.eligibleReasons.join(" · ")}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleAssign(selectedBooking.id, c.ambulanceId)
                        }
                        className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Confirm Assignment
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {excluded.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Excluded Fleet (Transparency)
                  </h3>
                  <ul className="mt-1 space-y-1 text-xs text-slate-600">
                    {excluded.map((ex) => (
                      <li key={ex.vehicleLabel}>
                        <strong>{ex.vehicleLabel}:</strong>{" "}
                        {ex.reasons.join(", ")}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
