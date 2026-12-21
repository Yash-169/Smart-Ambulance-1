"use client";

import { useCallback, useEffect, useState } from "react";
import { Navigation, Play } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import type {
  Ambulance,
  AmbulanceLocation,
  Assignment,
  Booking,
  DeclineReasonCode,
} from "@/types/domain";

interface DriverMeResponse {
  driverId: string;
  driverName: string;
  isOnDuty: boolean;
  vehicle: Ambulance | null;
  location: AmbulanceLocation | null;
  activeAssignment: Assignment | null;
  booking: Booking | null;
}

const DEMO_DRIVERS = [
  { id: "demo-driver-01", label: "Driver 1 — DEMO-AMB-01 (BLS)" },
  { id: "demo-driver-02", label: "Driver 2 — DEMO-AMB-02 (ALS)" },
  { id: "demo-driver-03", label: "Driver 3 — DEMO-AMB-03 (BLS)" },
];

const NEXT_STATUS: Record<string, string | null> = {
  ACCEPTED: "EN_ROUTE",
  EN_ROUTE: "ARRIVED",
  ARRIVED: "TRANSPORTING",
  TRANSPORTING: "COMPLETED",
};

export default function DriverConsolePage() {
  const [driverId, setDriverId] = useState("demo-driver-01");
  const [data, setData] = useState<DriverMeResponse | null>(null);
  const [declineReason, setDeclineReason] =
    useState<DeclineReasonCode>("VEHICLE_ISSUE");
  const [msg, setMsg] = useState<string | null>(null);

  const loadDriver = useCallback(async () => {
    const res = await fetch("/api/driver/me", {
      headers: {
        "x-demo-role": "DRIVER",
        "x-demo-user-id": driverId,
      },
      cache: "no-store",
    });
    if (res.ok) {
      setData(await res.json());
    }
  }, [driverId]);

  useEffect(() => {
    loadDriver();
    const t = setInterval(loadDriver, 4000);
    return () => clearInterval(t);
  }, [loadDriver]);

  async function setAvailability(availability: "AVAILABLE" | "UNAVAILABLE") {
    if (!data?.vehicle) return;
    setMsg(null);
    const res = await fetch(
      `/api/ambulances/${data.vehicle.id}/availability`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-demo-role": "DRIVER",
          "x-demo-user-id": driverId,
        },
        body: JSON.stringify({ availability }),
      }
    );
    const json = await res.json();
    if (!res.ok) setMsg(json.error);
    await loadDriver();
  }

  async function respondOffer(decision: "ACCEPT" | "DECLINE") {
    if (!data?.activeAssignment) return;
    setMsg(null);
    const res = await fetch(
      `/api/assignments/${data.activeAssignment.id}/response`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-demo-role": "DRIVER",
          "x-demo-user-id": driverId,
        },
        body: JSON.stringify(
          decision === "ACCEPT"
            ? { decision: "ACCEPT" }
            : { decision: "DECLINE", reasonCode: declineReason }
        ),
      }
    );
    const json = await res.json();
    if (!res.ok) setMsg(json.error);
    await loadDriver();
  }

  async function advanceTripStatus(nextStatus: string) {
    if (!data?.booking) return;
    setMsg(null);
    const res = await fetch(`/api/bookings/${data.booking.id}/status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-demo-role": "DRIVER",
        "x-demo-user-id": driverId,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = await res.json();
    if (!res.ok) setMsg(json.error);
    await loadDriver();
  }

  async function stepSimulatorLocation() {
    if (!data?.vehicle || !data.location) return;
    const targetLat = data.booking?.pickupLat ?? 18.5289;
    const targetLng = data.booking?.pickupLng ?? 73.8744;
    const nextLat = Number(
      (data.location.lat + (targetLat - data.location.lat) * 0.35).toFixed(6)
    );
    const nextLng = Number(
      (data.location.lng + (targetLng - data.location.lng) * 0.35).toFixed(6)
    );
    await fetch(`/api/ambulances/${data.vehicle.id}/location`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-demo-role": "DRIVER",
        "x-demo-user-id": driverId,
      },
      body: JSON.stringify({
        lat: nextLat,
        lng: nextLng,
        accuracyMeters: 12,
        source: "SIMULATOR",
        recordedAt: new Date().toISOString(),
      }),
    });
    setMsg("Simulated location stepped toward pickup.");
    await loadDriver();
  }

  const nextStatus = data?.booking
    ? NEXT_STATUS[data.booking.status] ?? null
    : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Driver Operations Console
          </h1>
          <p className="text-sm text-slate-600">
            View only your linked vehicle and active assignment.
          </p>
        </div>
        <select
          aria-label="Select demo driver"
          value={driverId}
          onChange={(e) => setDriverId(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium"
        >
          {DEMO_DRIVERS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      {msg && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-900">
          {msg}
        </div>
      )}

      {data?.vehicle && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  {data.vehicle.vehicleLabel} ({data.vehicle.category})
                </h2>
                <StatusBadge
                  status={data.vehicle.availability}
                  kind="availability"
                />
              </div>
              <p className="text-xs text-slate-500">
                Driver: {data.driverName} · On Duty:{" "}
                {data.isOnDuty ? "Yes" : "No"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAvailability("AVAILABLE")}
                className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Mark Available
              </button>
              <button
                type="button"
                onClick={() => setAvailability("UNAVAILABLE")}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Mark Unavailable
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3 text-xs">
            <div>
              <span className="font-semibold text-slate-800">
                Location Mode:
              </span>{" "}
              <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-900">
                {data.location?.source ?? "SIMULATOR"}
              </span>{" "}
              {data.location && (
                <span className="text-slate-600">
                  ({data.location.lat.toFixed(4)}, {data.location.lng.toFixed(4)}) ·
                  Updated {new Date(data.location.recordedAt).toLocaleTimeString()}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={stepSimulatorLocation}
              className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-800"
            >
              <Play className="h-3 w-3" aria-hidden="true" />
              Step Simulated Location
            </button>
          </div>
        </div>
      )}

      {data?.activeAssignment && data.booking ? (
        <div className="rounded-xl border border-blue-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Active Assignment · {data.booking.pickupLabel}
            </h2>
            <StatusBadge status={data.booking.status} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Instructions: {data.booking.pickupInstructions ?? "None"} · Contact:{" "}
            {data.booking.contactPhone}
          </p>

          {data.activeAssignment.status === "OFFERED" ? (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => respondOffer("ACCEPT")}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Accept Assignment
              </button>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Decline reason"
                  value={declineReason}
                  onChange={(e) =>
                    setDeclineReason(e.target.value as DeclineReasonCode)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="VEHICLE_ISSUE">Vehicle Issue</option>
                  <option value="SHIFT_ENDING">Shift Ending</option>
                  <option value="TRAFFIC_BLOCKED">Traffic Blocked</option>
                  <option value="EQUIPMENT_UNAVAILABLE">
                    Equipment Unavailable
                  </option>
                  <option value="OTHER_OPERATIONAL">Other Operational</option>
                </select>
                <button
                  type="button"
                  onClick={() => respondOffer("DECLINE")}
                  className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-100"
                >
                  Decline
                </button>
              </div>
            </div>
          ) : (
            nextStatus && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => advanceTripStatus(nextStatus)}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  Mark {nextStatus.replace(/_/g, " ")}
                </button>
              </div>
            )
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
          No active assignment for this driver right now.
        </div>
      )}
    </div>
  );
}
