import { AlertTriangle, PhoneCall } from "lucide-react";

export function EmergencyFallbackBanner() {
  return (
    <div
      role="region"
      aria-label="Emergency service disclaimer"
      className="border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-amber-950"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2 font-medium">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            <strong>Prototype only — not an emergency service.</strong> This app does
            not contact emergency dispatch. In Maharashtra, call{" "}
            <strong>108</strong> for ambulance assistance or <strong>112</strong> for
            emergency response.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="tel:108"
            className="inline-flex items-center gap-1 rounded-md bg-red-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-1"
          >
            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
            Call 108
          </a>
          <a
            href="tel:112"
            className="inline-flex items-center gap-1 rounded-md border border-red-700 bg-white px-2.5 py-1 text-xs font-semibold text-red-800 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-1"
          >
            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
            Call 112
          </a>
        </div>
      </div>
    </div>
  );
}
