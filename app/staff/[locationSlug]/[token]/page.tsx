"use client";

import { use, useEffect, useState } from "react";
import qrcode from "qrcode-generator";
import { supabase } from "@/lib/supabase";
import type { LoadLevel, StaffLocation } from "@/types/database";

/** QR of a string, as an inline <svg> string. Error-correction "M" tolerates
 * a printed sticker getting scuffed; version 0 auto-sizes to the URL. */
function qrSvg(text: string): string {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  return qr.createSvgTag(6, 2);
}

/**
 * Reception-desk kiosk for one hospital. Reached only via
 * /staff/<slug>/<token> — the token is a long random per-location string
 * (staff_tokens table, resolved through the staff_location RPC), so the URL
 * can't be guessed or enumerated. This is deliberately NOT full auth: it's
 * a trusted-source shortcut for a member of staff, so there's no geofence,
 * no rate limit, and no multi-step form — one tap files one report, marked
 * source='staff'.
 *
 * Intentionally plain: big buttons a person can hit without looking, no app
 * chrome, not linked from anywhere in the public UI.
 */

const DEPARTMENTS: { slug: string; label: string; sub: string }[] = [
  { slug: "trauma", label: "Trauma", sub: "Trauma / переломы" },
  { slug: "internal-medicine", label: "Terapeut", sub: "Терапевт / недомогание" },
  { slug: "surgery", label: "Kirurg", sub: "Хирург" },
];

const LEVELS: { level: LoadLevel; label: string; sub: string; classes: string }[] = [
  {
    level: "low",
    label: "Vaba",
    sub: "Свободно",
    classes: "bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700",
  },
  {
    level: "medium",
    label: "Järjekord",
    sub: "Есть очередь",
    classes: "bg-amber-500 hover:bg-amber-400 active:bg-amber-600",
  },
  {
    level: "high",
    label: "Pikk ooteaeg",
    sub: "Долгое ожидание",
    classes: "bg-rose-600 hover:bg-rose-500 active:bg-rose-700",
  },
];

type Phase =
  | { name: "loading" }
  | { name: "invalid" }
  | { name: "ready" }
  | { name: "submitting" }
  | { name: "done"; level: LoadLevel; dept: string }
  | { name: "error"; message: string };

export default function StaffKioskPage({
  params,
}: {
  params: Promise<{ locationSlug: string; token: string }>;
}) {
  const { locationSlug, token } = use(params);
  const [location, setLocation] = useState<StaffLocation | null>(null);
  const [phase, setPhase] = useState<Phase>({ name: "loading" });
  const [deptSlug, setDeptSlug] = useState<string | null>(null);
  const [showLabel, setShowLabel] = useState(false);
  // This page's own URL — the thing the desk QR should point back to. Read
  // after mount so it's the real address, not an SSR guess.
  const [selfUrl, setSelfUrl] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelfUrl(window.location.href);
  }, []);

  useEffect(() => {
    let cancelled = false;
    supabase
      .rpc("staff_location", { p_slug: locationSlug, p_token: token })
      .then(({ data, error }) => {
        if (cancelled) return;
        const row = Array.isArray(data) ? data[0] : null;
        if (error || !row) {
          setPhase({ name: "invalid" });
          return;
        }
        setLocation(row);
        setPhase({ name: "ready" });
      });
    return () => {
      cancelled = true;
    };
  }, [locationSlug, token]);

  async function fileReport(level: LoadLevel) {
    if (!location || !deptSlug) return;
    setPhase({ name: "submitting" });

    // Look up the department id for this location + slug. Small fixed set,
    // so a per-tap round-trip is fine and keeps the page stateless.
    const { data: dept, error: deptErr } = await supabase
      .from("departments")
      .select("id")
      .eq("location_id", location.id)
      .eq("slug", deptSlug)
      .maybeSingle();

    if (deptErr || !dept) {
      setPhase({ name: "error", message: "Osakonda ei leitud" });
      return;
    }

    const { error } = await supabase.from("queue_reports").insert({
      location_id: location.id,
      department_id: dept.id,
      load_level: level,
      device_id: `staff-kiosk:${location.id}`,
      source: "staff",
    });

    if (error) {
      setPhase({ name: "error", message: error.message });
      return;
    }

    setPhase({ name: "done", level, dept: deptSlug });
    setTimeout(() => {
      setDeptSlug(null);
      setPhase({ name: "ready" });
    }, 2200);
  }

  if (phase.name === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-400">
        …
      </main>
    );
  }

  if (phase.name === "invalid") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-2 bg-slate-100 px-6 text-center">
        <p className="text-2xl font-semibold text-slate-800">Link ei kehti</p>
        <p className="text-slate-500">
          Kontrolli aadressi või küsi uus link.
        </p>
      </main>
    );
  }

  const currentDept = DEPARTMENTS.find((d) => d.slug === deptSlug);

  // Printable desk label: the QR is just this page's own URL, so scanning
  // it reopens the kiosk. Nothing new to wire up — reception opens the
  // link once on any screen, prints this, and sticks it to the counter.
  if (showLabel) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-slate-100 p-6 print:min-h-0 print:bg-white print:p-0">
        <div className="w-full max-w-sm rounded-3xl border-2 border-slate-900 bg-white p-8 text-center">
          <p className="text-xs font-semibold tracking-[0.15em] text-slate-500 uppercase">
            Queue Live
          </p>
          <h2 className="mt-1 text-2xl leading-tight font-bold text-slate-900">
            {location?.name}
          </h2>
          <div
            className="mx-auto mt-6 w-56 [&>svg]:h-auto [&>svg]:w-full"
            aria-hidden
            dangerouslySetInnerHTML={{ __html: selfUrl ? qrSvg(selfUrl) : "" }}
          />
          <p className="mt-6 text-lg font-semibold text-slate-900">
            Skanni ja märgi koormus
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Отметьте загрузку · 5 секунд · только персонал
          </p>
          <p className="mt-4 text-[0.7rem] break-all text-slate-400">{selfUrl}</p>
        </div>
        <div className="flex gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
          >
            Prindi · Печать
          </button>
          <button
            type="button"
            onClick={() => setShowLabel(false)}
            className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600"
          >
            Tagasi
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col bg-slate-100">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">
          Personali sisestus · официальный ввод
        </p>
        <h1 className="mt-0.5 text-xl font-bold text-slate-900 sm:text-2xl">
          {location?.name}
        </h1>
      </header>

      <div className="flex flex-1 flex-col p-4 sm:p-6">
        {phase.name === "done" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-12 w-12 text-emerald-600"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
            <p className="text-2xl font-bold text-slate-900">Salvestatud</p>
            <p className="text-slate-500">
              {DEPARTMENTS.find((d) => d.slug === phase.dept)?.label} —{" "}
              {LEVELS.find((l) => l.level === phase.level)?.label}
            </p>
          </div>
        ) : !deptSlug ? (
          <>
            <p className="mb-3 text-lg font-semibold text-slate-700">
              Vali suund
            </p>
            <div className="grid flex-1 grid-rows-3 gap-4">
              {DEPARTMENTS.map((d) => (
                <button
                  key={d.slug}
                  type="button"
                  onClick={() => setDeptSlug(d.slug)}
                  className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm transition-transform active:scale-[0.98]"
                >
                  <span className="text-3xl font-bold sm:text-4xl">{d.label}</span>
                  <span className="mt-1 text-sm text-slate-400">{d.sub}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowLabel(true)}
              className="mt-4 self-center text-sm font-medium text-slate-400 underline underline-offset-2"
            >
              Silt lauale · табличка на стойку
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setDeptSlug(null)}
              className="mb-3 self-start text-sm font-medium text-slate-500"
            >
              ← Tagasi
            </button>
            <p className="mb-3 text-lg font-semibold text-slate-700">
              {currentDept?.label}: milline on järjekord?
            </p>
            <div className="grid flex-1 grid-rows-3 gap-4">
              {LEVELS.map((l) => (
                <button
                  key={l.level}
                  type="button"
                  disabled={phase.name === "submitting"}
                  onClick={() => fileReport(l.level)}
                  className={`flex flex-col items-center justify-center rounded-2xl text-white shadow-sm transition-transform active:scale-[0.98] disabled:opacity-60 ${l.classes}`}
                >
                  <span className="text-3xl font-bold sm:text-4xl">{l.label}</span>
                  <span className="mt-1 text-sm text-white/80">{l.sub}</span>
                </button>
              ))}
            </div>
            {phase.name === "error" && (
              <p className="mt-3 text-center text-sm font-medium text-rose-600">
                {phase.message}
              </p>
            )}
          </>
        )}
      </div>
    </main>
  );
}
