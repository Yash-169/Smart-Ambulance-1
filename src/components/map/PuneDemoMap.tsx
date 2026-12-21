"use client";

import type { LatLng } from "@/types/domain";

export interface MapMarker {
  id: string;
  label: string;
  lat: number;
  lng: number;
  kind: "pickup" | "ambulance_available" | "ambulance_busy" | "ambulance_stale";
  isSimulated?: boolean;
}

interface PuneDemoMapProps {
  markers: MapMarker[];
  polyline?: LatLng[];
  title?: string;
}

// Bounding box around Pune demo area
const MIN_LAT = 18.485;
const MAX_LAT = 18.570;
const MIN_LNG = 73.785;
const MAX_LNG = 73.945;

function project(lat: number, lng: number) {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * 600;
  const y = (1 - (lat - MIN_LAT) / (MAX_LAT - MIN_LAT)) * 320;
  return {
    x: Math.max(20, Math.min(580, x)),
    y: Math.max(20, Math.min(300, y)),
  };
}

export function PuneDemoMap({
  markers,
  polyline = [],
  title = "Pune Demo Coordination Map (Synthetic Coordinates)",
}: PuneDemoMapProps) {
  const polyPoints = polyline
    .map((p) => {
      const pt = project(p.lat, p.lng);
      return `${pt.x},${pt.y}`;
    })
    .join(" ");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
          DEMO / SIMULATED MAP
        </span>
      </div>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
        <svg
          viewBox="0 0 600 320"
          className="h-64 w-full"
          role="img"
          aria-label={title}
        >
          {/* Subtle coordinate grid */}
          <defs>
            <pattern id="grid" width="60" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 60 0 L 0 0 0 40"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="600" height="320" fill="url(#grid)" />

          {/* Simulated route polyline */}
          {polyline.length >= 2 && (
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="3"
              strokeDasharray="6 4"
              points={polyPoints}
            />
          )}

          {/* Markers */}
          {markers.map((m) => {
            const pt = project(m.lat, m.lng);
            const fill =
              m.kind === "pickup"
                ? "#dc2626"
                : m.kind === "ambulance_available"
                  ? "#059669"
                  : m.kind === "ambulance_busy"
                    ? "#d97706"
                    : "#64748b";
            return (
              <g key={m.id} transform={`translate(${pt.x}, ${pt.y})`}>
                <circle r="8" fill={fill} stroke="#ffffff" strokeWidth="2" />
                <text
                  x="11"
                  y="4"
                  fontSize="11"
                  fontWeight="600"
                  fill="#0f172a"
                >
                  {m.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Pickup
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Eligible / Active Ambulance
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-600" /> Busy / Assigned
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" /> Stale / Unverified
        </span>
      </div>
    </div>
  );
}
