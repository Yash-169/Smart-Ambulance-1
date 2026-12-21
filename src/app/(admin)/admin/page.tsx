"use client";

import { useCallback, useEffect, useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import type {
  Ambulance,
  DriverVehicleLink,
  Provider,
  ProviderStatus,
} from "@/types/domain";

interface AdminFleetResponse {
  providers: Provider[];
  ambulances: Ambulance[];
  driverLinks: DriverVehicleLink[];
}

export default function AdminConsolePage() {
  const [data, setData] = useState<AdminFleetResponse | null>(null);

  const loadFleet = useCallback(async () => {
    const res = await fetch("/api/admin/fleet", {
      headers: { "x-demo-role": "ADMIN" },
      cache: "no-store",
    });
    if (res.ok) {
      setData(await res.json());
    }
  }, []);

  useEffect(() => {
    loadFleet();
  }, [loadFleet]);

  async function updateProviderStatus(
    providerId: string,
    status: ProviderStatus
  ) {
    await fetch("/api/admin/fleet", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-demo-role": "ADMIN",
      },
      body: JSON.stringify({
        action: "SET_PROVIDER_STATUS",
        providerId,
        status,
      }),
    });
    await loadFleet();
  }

  async function toggleVehicleActive(ambulanceId: string, isActive: boolean) {
    await fetch("/api/admin/fleet", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-demo-role": "ADMIN",
      },
      body: JSON.stringify({
        action: "TOGGLE_VEHICLE_ACTIVE",
        ambulanceId,
        isActive,
      }),
    });
    await loadFleet();
  }

  if (!data) {
    return <p className="text-sm text-slate-600">Loading admin fleet...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Administrator Console (Synthetic Demo Fleet)
        </h1>
        <p className="text-sm text-slate-600">
          Manage provider verification, vehicle active status, and driver links.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Demo Providers
        </h2>
        <div className="space-y-3">
          {data.providers.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{p.name}</span>
                  <StatusBadge status={p.status} kind="provider" />
                </div>
                <p className="text-xs text-slate-500">{p.serviceAreaLabel}</p>
              </div>
              <div className="flex gap-2">
                {(["VERIFIED", "PENDING", "SUSPENDED"] as ProviderStatus[]).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateProviderStatus(p.id, st)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                        p.status === st
                          ? "bg-slate-900 text-white"
                          : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Demo Ambulances
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {data.ambulances.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 p-3"
            >
              <div>
                <div className="font-semibold text-slate-900">
                  {a.vehicleLabel} ({a.category})
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <StatusBadge status={a.availability} kind="availability" />
                  <span className="text-xs text-slate-500">
                    {a.isActive ? "Active" : "Deactivated"}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleVehicleActive(a.id, !a.isActive)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                {a.isActive ? "Deactivate" : "Activate"}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
