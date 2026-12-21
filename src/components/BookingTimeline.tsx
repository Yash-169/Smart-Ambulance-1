import type { BookingEvent } from "@/types/domain";

export function BookingTimeline({ events }: { events: BookingEvent[] }) {
  if (events.length === 0) {
    return <p className="text-sm text-slate-500">No events recorded yet.</p>;
  }

  return (
    <ol className="space-y-3 border-l-2 border-slate-200 pl-4">
      {events.map((ev) => (
        <li key={ev.id} className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-slate-600 ring-2 ring-white"
          />
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm font-semibold text-slate-900">
              {ev.eventType.replace(/_/g, " ")}
            </span>
            <time
              dateTime={ev.createdAt}
              className="text-xs text-slate-500"
            >
              {new Date(ev.createdAt).toLocaleTimeString()}
            </time>
          </div>
          <p className="text-xs text-slate-600">
            Actor: {ev.actorRole}
            {ev.fromStatus && ev.toStatus
              ? ` · ${ev.fromStatus} → ${ev.toStatus}`
              : ev.toStatus
                ? ` · Status: ${ev.toStatus}`
                : ""}
          </p>
        </li>
      ))}
    </ol>
  );
}
