import Link from "next/link";
import { Ambulance, ClipboardList, ShieldCheck, UserCheck } from "lucide-react";

const ROLES = [
  {
    title: "Patient / Attendant",
    href: "/request",
    description:
      "Submit a demo pickup request via browser GPS or Pune landmarks, view status, and track only your assigned ambulance.",
    icon: UserCheck,
    cta: "Request Demo Ambulance",
  },
  {
    title: "Dispatcher",
    href: "/dispatcher",
    description:
      "Review incoming requests, inspect fleet freshness & verification, run eligibility ranking, and confirm atomic assignments.",
    icon: ClipboardList,
    cta: "Open Dispatcher Console",
  },
  {
    title: "Ambulance Driver",
    href: "/driver",
    description:
      "Manage vehicle availability, accept or decline offered assignments, step through trip statuses, and send simulated/GPS updates.",
    icon: Ambulance,
    cta: "Open Driver Console",
  },
  {
    title: "Administrator",
    href: "/admin",
    description:
      "Manage synthetic demo providers, verification states, vehicles, and driver duty links.",
    icon: ShieldCheck,
    cta: "Open Admin Console",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
          Simulation-First Hackathon Prototype · Pune Demo Geography
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Smart Ambulance Response &amp; Coordination Platform
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600 sm:text-base">
          Demonstrates verified fleet availability, capability-aware matching,
          location-freshness checks, dispatcher-confirmed atomic assignment, and
          transparent live/simulated tracking across four role-based experiences.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {ROLES.map((role) => {
          const Icon = role.icon;
          return (
            <div
              key={role.href}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="rounded-lg bg-slate-100 p-2 text-slate-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {role.title}
                  </h2>
                </div>
                <p className="mt-2 text-sm text-slate-600">{role.description}</p>
              </div>
              <div className="mt-4">
                <Link
                  href={role.href}
                  className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  {role.cta}
                </Link>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
