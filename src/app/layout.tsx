import type { Metadata } from "next";
import Link from "next/link";
import { EmergencyFallbackBanner } from "@/components/EmergencyFallbackBanner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smart Ambulance 1 — Demo Coordination Platform",
  description:
    "Simulation-first ambulance coordination prototype for patient request, dispatcher matching, driver workflow, and transparent tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <EmergencyFallbackBanner />
        <header className="border-b border-slate-200 bg-white">
          <nav
            aria-label="Primary navigation"
            className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3"
          >
            <Link
              href="/"
              className="flex items-center gap-2 text-base font-bold text-slate-900"
            >
              <span className="rounded bg-blue-700 px-2 py-0.5 text-xs font-bold text-white">
                DEMO
              </span>
              Smart Ambulance 1
            </Link>
            <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
              <Link
                href="/request"
                className="rounded-md px-3 py-1.5 text-slate-700 hover:bg-slate-100"
              >
                Patient Request
              </Link>
              <Link
                href="/dispatcher"
                className="rounded-md px-3 py-1.5 text-slate-700 hover:bg-slate-100"
              >
                Dispatcher
              </Link>
              <Link
                href="/driver"
                className="rounded-md px-3 py-1.5 text-slate-700 hover:bg-slate-100"
              >
                Driver
              </Link>
              <Link
                href="/admin"
                className="rounded-md px-3 py-1.5 text-slate-700 hover:bg-slate-100"
              >
                Admin
              </Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
