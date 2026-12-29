"use client";

import { use, useCallback, useEffect, useState, useSyncExternalStore } from "react";
import qrcode from "qrcode-generator";
import { Gauge, Icon, Logo } from "@/components/Signs";
import { ago, formatTime, liveText } from "@/lib/i18n/live";
import { newId } from "@/lib/deviceId";
import { saveStaffReport } from "@/lib/saveReport";
import { BUCKETS, BUCKET_LEVEL, FRESH_MINUTES, gaugeLevel, keyOf, type Bucket, type WaitKey } from "@/lib/status";
import { supabase } from "@/lib/supabase";
import type { StaffLocation } from "@/types/database";

/**
 * Reception desk page of one hospital, reached only through
 * /staff/<slug>#<token>. The token is the key: whoever has the link can report.
 * It stands after "#" because a browser never sends that part to a server: it is
 * in no request to this site, no log and no Referer. It stays in the address bar,
 * so a reload keeps working. One tap is one report. A wrong tap is corrected by the right one, because the
 * latest staff report wins.
 */

const et = liveText.et;

/** "gt3" is an answer from before migration 0011: it was not stored more exactly. */
type Last = { wait: WaitKey; at: string };
type Tap = { id: string; wait: Bucket; at: number };

function qrSvg(text: string): string {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  return qr.createSvgTag(6, 2);
}

const onHash = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

export default function StaffPage({ params }: { params: Promise<{ locationSlug: string }> }) {
  const { locationSlug } = use(params);
  // The server never learns the token, so its page only says "opening".
  const token = useSyncExternalStore(
    onHash,
    () => window.location.hash.slice(1),
    () => null
  );
  if (token === null) return <Opening />;
  // Another link opened in the same tab changes only the part after "#": start afresh.
  return token ? <Desk key={token} locationSlug={locationSlug} token={token} /> : <BadLink />;
}

const NOTE = "grid min-h-svh place-content-center gap-4 p-6 text-center";

function Opening() {
  return (
    <main className={NOTE}>
      <p className="text-muted">Leht avaneb</p>
    </main>
  );
}

function BadLink() {
  return (
    <main className={NOTE}>
      <h1 className="title">Link ei kehti</h1>
      <p>Küsi uus link. · Ссылка не работает, попросите новую.</p>
    </main>
  );
}

function Desk({ locationSlug, token }: { locationSlug: string; token: string }) {
  const [location, setLocation] = useState<StaffLocation | null>(null);
  const [problem, setProblem] = useState<"token" | "network" | null>(null);
  const [last, setLast] = useState<Last | null>(null);
  const [now, setNow] = useState(0);
  const [saving, setSaving] = useState<Bucket | null>(null);
  /** Not confirmed by the server: "try again" sends this very tap, with its id and its time. */
  const [unsent, setUnsent] = useState<Tap | null>(null);
  const [expired, setExpired] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showLabel, setShowLabel] = useState(false);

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
    if (reports?.[0]) setLast({ wait: keyOf(reports[0]), at: reports[0].created_at });
    setNow(Date.now());
  }, [locationSlug, token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- every setState in load() comes after an await
    void load();
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, [load]);

  const press = (wait: Bucket) => void report({ id: newId(), wait, at: Date.now() });

  async function report(tap: Tap) {
    if (!location || saving) return;
    setSaving(tap.wait);
    setUnsent(null);
    setExpired(false);
    setSaved(false);
    try {
      const { outcome, at } = await saveStaffReport(
        token,
        { id: tap.id, location_id: location.id, load_level: BUCKET_LEVEL[tap.wait], wait_bucket: tap.wait },
        tap.at
      );
      if (outcome !== "saved") return setExpired(true);
      setLast({ wait: tap.wait, at });
      setNow(Date.now());
      setSaved(true);
    } catch {
      setUnsent(tap);
    } finally {
      setSaving(null);
    }
  }

  if (problem === "token") return <BadLink />;
  if (problem === "network")
    return (
      <main className={NOTE}>
        <h1 className="title">Ühendust ei ole</h1>
        <p>Kontrolli internetti. · Проверьте интернет.</p>
        <button type="button" className="btn" onClick={() => void load()}>
          Proovi uuesti
        </button>
      </main>
    );
  if (!location) return <Opening />;

  // Printed once and put on the desk: scanning it opens this very page.
  if (showLabel) {
    return (
      <main className="grid min-h-svh place-content-center justify-items-center gap-6 p-6">
        <div className="w-full max-w-sm rounded-3xl border-2 border-black bg-white p-8 text-center text-black">
          <h1 className="text-2xl">{location.name}</h1>
          <div
            className="mx-auto my-6 w-56 [&>svg]:h-auto [&>svg]:w-full"
            aria-hidden
            dangerouslySetInnerHTML={{ __html: qrSvg(`${window.location.origin}/staff/${locationSlug}#${token}`) }}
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

      <div className="grid flex-1 auto-rows-fr grid-cols-2 gap-3">
        {BUCKETS.map((wait) => {
          const current = fresh && last.wait === wait;
          return (
            <button
              key={wait}
              type="button"
              aria-pressed={current}
              disabled={saving !== null}
              onClick={() => press(wait)}
              className={`flex min-h-32 flex-col items-center justify-center gap-2 rounded-3xl border-4 p-3 sm:gap-3 sm:p-4 max-sm:[&>svg]:h-auto max-sm:[&>svg]:w-18 transition-transform active:scale-[0.98] ${
                current ? "border-accent bg-tint" : "border-hair bg-surface"
              }`}
            >
              <Gauge level={gaugeLevel(wait)} width={120} />
              <span className="text-[clamp(34px,5vw,76px)] leading-none font-extrabold">{et.buckets[wait]}</span>
              <span className="text-xl text-muted">{saving === wait ? "Salvestan" : liveText.ru.buckets[wait]}</span>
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
              Saatmata: {et.buckets[unsent.wait]} · Не отправлено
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
                {et.visitorsWait(et.waits[last.wait])}, {ago(last.at, now, "et")}.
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
