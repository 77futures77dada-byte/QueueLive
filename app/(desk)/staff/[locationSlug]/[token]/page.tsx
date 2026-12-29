"use client";

import { use, useCallback, useEffect, useState, useSyncExternalStore } from "react";
import qrcode from "qrcode-generator";
import { Gauge, Icon, Logo } from "@/components/Signs";
import { ago, formatTime } from "@/lib/i18n/live";
import { newId } from "@/lib/deviceId";
import { saveStaffReport } from "@/lib/saveReport";
import { FRESH_MINUTES } from "@/lib/status";
import { supabase } from "@/lib/supabase";
import type { LoadLevel, StaffLocation } from "@/types/database";

/**
 * Reception desk page of one hospital, reached only through
 * /staff/<slug>/<token>. The token is the key: whoever has the link can report.
 * One tap is one report. A wrong tap is corrected by the right one, because the
 * latest staff report wins.
 */

const LEVELS: { level: LoadLevel; bars: 1 | 2 | 3; label: string; sub: string }[] = [
  { level: "low", bars: 1, label: "Alla 1 tunni", sub: "До 1 часа" },
  { level: "medium", bars: 2, label: "1–3 tundi", sub: "1–3 часа" },
  { level: "high", bars: 3, label: "Üle 3 tunni", sub: "Больше 3 часов" },
];

type Last = { level: LoadLevel; at: string };
type Tap = { id: string; level: LoadLevel; at: number };

function qrSvg(text: string): string {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  return qr.createSvgTag(6, 2);
}

export default function StaffPage({
  params,
}: {
  params: Promise<{ locationSlug: string; token: string }>;
}) {
  const { locationSlug, token } = use(params);
  const [location, setLocation] = useState<StaffLocation | null>(null);
  const [problem, setProblem] = useState<"token" | "network" | null>(null);
  const [last, setLast] = useState<Last | null>(null);
  const [now, setNow] = useState(0);
  const [saving, setSaving] = useState<LoadLevel | null>(null);
  /** Not confirmed by the server: "try again" sends this very tap, with its id and its time. */
  const [unsent, setUnsent] = useState<Tap | null>(null);
  const [expired, setExpired] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showLabel, setShowLabel] = useState(false);
  const selfUrl = useSyncExternalStore(
    () => () => {},
    () => window.location.href,
    () => ""
  );

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("staff_location", {
      p_slug: locationSlug,
      p_token: token,
    });
    if (error) return setProblem("network");
    const row = data[0];
    if (!row) return setProblem("token");
    setProblem(null);
    setLocation(row);
    const since = new Date(Date.now() - FRESH_MINUTES * 60_000).toISOString();
    const { data: reports } = await supabase
      .from("queue_reports")
      .select("*")
      .eq("location_id", row.id)
      .eq("source", "staff")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(1);
    if (reports?.[0]) setLast({ level: reports[0].load_level, at: reports[0].created_at });
    setNow(Date.now());
  }, [locationSlug, token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- every setState in load() comes after an await
    void load();
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, [load]);

  const press = (level: LoadLevel) => void report({ id: newId(), level, at: Date.now() });

  async function report(tap: Tap) {
    if (!location || saving) return;
    setSaving(tap.level);
    setUnsent(null);
    setExpired(false);
    setSaved(false);
    try {
      const { outcome, at } = await saveStaffReport(
        token,
        { id: tap.id, location_id: location.id, load_level: tap.level },
        tap.at
      );
      if (outcome !== "saved") return setExpired(true);
      setLast({ level: tap.level, at });
      setNow(Date.now());
      setSaved(true);
    } catch {
      setUnsent(tap);
    } finally {
      setSaving(null);
    }
  }

  if (problem || !location) {
    return (
      <main className="grid min-h-svh place-content-center gap-4 p-6 text-center">
        {problem === "token" ? (
          <>
            <h1 className="title">Link ei kehti</h1>
            <p>Küsi uus link. · Ссылка не работает, попросите новую.</p>
          </>
        ) : problem === "network" ? (
          <>
            <h1 className="title">Ühendust ei ole</h1>
            <p>Kontrolli internetti. · Проверьте интернет.</p>
            <button type="button" className="btn" onClick={() => void load()}>
              Proovi uuesti
            </button>
          </>
        ) : (
          <p className="text-muted">Leht avaneb</p>
        )}
      </main>
    );
  }

  // Printed once and put on the desk: scanning it opens this very page.
  if (showLabel) {
    return (
      <main className="grid min-h-svh place-content-center justify-items-center gap-6 p-6">
        <div className="w-full max-w-sm rounded-3xl border-2 border-black bg-white p-8 text-center text-black">
          <h1 className="text-2xl">{location.name}</h1>
          <div
            className="mx-auto my-6 w-56 [&>svg]:h-auto [&>svg]:w-full"
            aria-hidden
            dangerouslySetInnerHTML={{ __html: qrSvg(selfUrl) }}
          />
          <p className="text-xl font-bold">Skanni ja märgi ooteaeg</p>
          <p>Ainult personalile · только для персонала</p>
        </div>
        <div className="no-print grid w-full max-w-sm gap-3">
          <button type="button" className="btn" onClick={() => window.print()}>
            Prindi
          </button>
          <button type="button" className="btn btn-line" onClick={() => setShowLabel(false)}>
            Tagasi
          </button>
        </div>
      </main>
    );
  }

  const fresh = last !== null && now - Date.parse(last.at) <= FRESH_MINUTES * 60_000;

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-6xl flex-col gap-4 p-4 sm:p-6">
      <header className="flex items-center gap-3">
        <Logo size={56} />
        <div>
          <p className="font-semibold">
            {location.name} <span className="font-normal text-muted">· prototüüp</span>
          </p>
          <h1 className="text-[clamp(30px,5vw,48px)] leading-none">Kui kaua praegu oodatakse?</h1>
          <p className="mt-1 text-base text-muted">Сколько сейчас ждут?</p>
        </div>
      </header>

      <div className="grid flex-1 auto-rows-fr gap-3 lg:grid-cols-3">
        {LEVELS.map(({ level, bars, label, sub }) => {
          const current = fresh && last.level === level;
          return (
            <button
              key={level}
              type="button"
              aria-pressed={current}
              disabled={saving !== null}
              onClick={() => press(level)}
              className={`flex min-h-32 flex-col items-center justify-center gap-3 rounded-3xl border-4 p-4 transition-transform active:scale-[0.98] ${
                current ? "border-accent bg-tint" : "border-hair bg-surface"
              }`}
            >
              <Gauge level={bars} width={120} />
              <span className="text-[clamp(34px,5vw,76px)] leading-none font-extrabold">{label}</span>
              <span className="text-xl text-muted">{saving === level ? "Salvestan" : sub}</span>
            </button>
          );
        })}
      </div>

      <div className="panel flex min-h-24 items-center gap-4" aria-live="polite">
        {saving ? (
          <p className="text-xl font-bold">Saadame · Отправляем</p>
        ) : unsent ? (
          <div className="flex flex-1 flex-wrap items-center justify-between gap-4">
            <p role="alert" className="text-xl font-bold">
              Saatmata: {LEVELS.find((l) => l.level === unsent.level)?.label} · Не отправлено
            </p>
            <button type="button" className="btn" onClick={() => void report(unsent)}>
              Proovi uuesti · Повторить
            </button>
          </div>
        ) : expired ? (
          <p role="alert" className="text-xl font-bold">
            Märge on aegunud, märgi uuesti. · Отметка устарела, отметьте заново.
          </p>
        ) : fresh ? (
          <>
            {saved && (
              <span className="grid size-14 flex-none place-items-center rounded-full bg-primary text-white">
                <Icon key={last.at} name="check" size={34} />
              </span>
            )}
            <p>
              <strong className="block text-2xl leading-tight">
                {saved ? "Salvestatud" : "Viimati uuendatud"} kell {formatTime(last.at, "et")}
              </strong>
              <span className="text-muted">
                {LEVELS.find((l) => l.level === last.level)?.label}, {ago(last.at, now, "et")}.
                Külastajad näevad seda 2 tundi.
              </span>
            </p>
          </>
        ) : (
          <p>
            <strong className="block text-2xl leading-tight">Viimase 2 tunni kohta märget ei ole</strong>
            <span className="text-muted">Külastajad näevad praegu tavalist ooteaega.</span>
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          setSaved(false);
          setShowLabel(true);
        }}
        className="link min-h-12 self-center"
      >
        Prindi silt lauale
      </button>
    </main>
  );
}
