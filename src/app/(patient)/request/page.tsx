"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Navigation } from "lucide-react";

const PUNE_LANDMARKS = [
  { label: "Shivajinagar Bus Stand (Demo)", lat: 18.5308, lng: 73.8475 },
  { label: "Deccan Gymkhana (Demo)", lat: 18.5167, lng: 73.8415 },
  { label: "Koregaon Park Lane 5 (Demo)", lat: 18.5362, lng: 73.8939 },
  { label: "Kothrud Stand (Demo)", lat: 18.5074, lng: 73.8077 },
  { label: "Pune Railway Station (Demo)", lat: 18.5289, lng: 73.8744 },
];

export default function PatientRequestPage() {
  const router = useRouter();
  const [lat, setLat] = useState(18.5289);
  const [lng, setLng] = useState(73.8744);
  const [pickupLabel, setPickupLabel] = useState("Pune Railway Station (Demo)");
  const [contactPhone, setContactPhone] = useState("+919800000001");
  const [pickupInstructions, setPickupInstructions] = useState(
    "Near main portico gate"
  );
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" ? crypto.randomUUID() : `req-${Date.now()}`
  );

  function handleUseGps() {
    if (!navigator.geolocation) {
      setGpsStatus("Browser geolocation unavailable. Use a landmark or enter coordinates.");
      return;
    }
    setGpsStatus("Requesting browser location permission...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(6)));
        setLng(Number(pos.coords.longitude.toFixed(6)));
        setPickupLabel("Current browser location (verify pin)");
        setGpsStatus(
          `Captured location (±${Math.round(pos.coords.accuracy)}m). Adjust manually if needed.`
        );
      },
      () => {
        setGpsStatus(
          "Location permission denied or unavailable. Select a demo landmark or enter coordinates manually."
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-demo-role": "PATIENT",
          "idempotency-key": idempotencyKey,
        },
        body: JSON.stringify({
          pickup: { lat: Number(lat), lng: Number(lng) },
          pickupLabel,
          contactPhone,
          pickupInstructions: pickupInstructions || null,
          idempotencyKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to create request");
        setSubmitting(false);
        return;
      }
      router.push(`/booking/${data.booking.id}`);
    } catch {
      setError("Network error while creating booking.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">
          Request Demo Ambulance
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Provide pickup location and a contact number. Do not enter medical
          diagnoses or clinical history.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-800">
                Pickup Location (Pune Demo Area)
              </span>
              <button
                type="button"
                onClick={handleUseGps}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                Use Browser GPS
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Location is used only to match a demo ambulance to your pickup point.
            </p>
            {gpsStatus && (
              <p className="mt-2 text-xs font-medium text-blue-700">{gpsStatus}</p>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              {PUNE_LANDMARKS.map((lm) => (
                <button
                  key={lm.label}
                  type="button"
                  onClick={() => {
                    setLat(lm.lat);
                    setLng(lm.lng);
                    setPickupLabel(lm.label);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
                >
                  <MapPin className="h-3 w-3 text-red-600" aria-hidden="true" />
                  {lm.label.replace(" (Demo)", "")}
                </button>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-slate-700">
                Latitude
                <input
                  type="number"
                  step="0.000001"
                  required
                  value={lat}
                  onChange={(e) => setLat(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700">
                Longitude
                <input
                  type="number"
                  step="0.000001"
                  required
                  value={lng}
                  onChange={(e) => setLng(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </label>
            </div>
          </div>

          <label className="block text-sm font-medium text-slate-800">
            Pickup Landmark / Address Label
            <input
              type="text"
              required
              maxLength={160}
              value={pickupLabel}
              onChange={(e) => setPickupLabel(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </label>

          <label className="block text-sm font-medium text-slate-800">
            Contact Phone (Synthetic / Demo)
            <input
              type="tel"
              required
              maxLength={20}
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </label>

          <label className="block text-sm font-medium text-slate-800">
            Short Pickup / Gate Instruction (Optional, max 240 chars)
            <input
              type="text"
              maxLength={240}
              value={pickupInstructions}
              onChange={(e) => setPickupInstructions(e.target.value)}
              placeholder="e.g. Gate 2 near security desk"
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-800"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {submitting ? "Submitting Request..." : "Submit Demo Ambulance Request"}
          </button>
        </form>
      </div>
    </div>
  );
}
