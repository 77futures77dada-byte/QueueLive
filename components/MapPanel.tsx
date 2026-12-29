"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { formatKm, liveText } from "@/lib/i18n/live";
import { routeHref, telHref, type HospitalRow } from "@/lib/links";
import type { Locale } from "@/lib/locales";
import { retryMap, setMapFull, useMapScreen } from "@/lib/mapScreen";
import { closeHospital, selectHospital, useSelectedHospitalId } from "@/lib/selected";
import { Locate, useStops } from "./HospitalRows";
import { MapNote, type MapText } from "./MapSlot";
import { Icon } from "./Signs";
import { WaitLine } from "./Wait";

export type PanelHospital = HospitalRow & { usualLong: string; entrance: string };

/**
 * One panel for the list and for every hospital. It is not a dialog: the map
 * behind it stays alive, so the next hospital is always one tap away.
 */
export default function MapPanel({
  lang,
  rows,
  text,
}: {
  lang: Locale;
  rows: PanelHospital[];
  text: MapText;
}) {
  const t = liveText[lang];
  const selectedHospitalId = useSelectedHospitalId();
  const hospital = rows.find((r) => r.slug === selectedHospitalId);
  const { phase, full } = useMapScreen();
  const ready = phase === "ready";
  const stops = useStops(rows);

  // Without a map there is nothing to uncover, so the panel is open by itself.
  // Once the person has touched it, it stays open when the map does come.
  const [open, setOpen] = useState(false);
  const [had, setHad] = useState(!!hospital);
  if (had !== !!hospital) {
    setHad(!!hospital);
    setOpen(false);
  }
  const shown = open || !ready;
  const touched = () => {
    if (!ready) setOpen(true);
  };

  const sheet = useRef<HTMLElement>(null);
  const picks = useRef<HTMLDivElement>(null);

  function close() {
    closeHospital();
    sheet.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (hospital) closeHospital();
      else if (full) setMapFull(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hospital, full]);

  useEffect(() => {
    sheet.current?.scrollTo(0, 0);
    const row = picks.current;
    const on = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (row && on) row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
  }, [selectedHospitalId]);

  // Pull the head of the panel: down folds it, down again closes it, up opens it.
  const from = useRef<number | null>(null);
  const pull = (y: number) => {
    if (sheet.current) sheet.current.style.transform = y > 0 ? `translateY(${y}px)` : "";
  };
  function onDown(e: PointerEvent<HTMLElement>) {
    if (!ready || (e.target as Element).closest("a, button")) return;
    from.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onUp(e: PointerEvent<HTMLElement>) {
    if (from.current === null) return;
    const moved = e.clientY - from.current;
    from.current = null;
    pull(0);
    if (e.type === "pointercancel") return;
    if (moved > 40) {
      if (open) setOpen(false);
      else if (hospital) closeHospital();
    } else if (moved < -24) setOpen(true);
  }

  const toggle = (more: string, less: string) =>
    ready && (
      <button type="button" className="fold" aria-expanded={shown} onClick={() => setOpen(!open)}>
        {shown ? less : more}
      </button>
    );

  return (
    <>
      <div ref={picks} className="picks" role="group" aria-label={text.list}>
        {rows.map((row) => (
          <button
            key={row.slug}
            type="button"
            className="pick"
            aria-pressed={row === hospital}
            onClick={() => selectHospital(row.slug)}
          >
            {row.mapName}
          </button>
        ))}
      </div>

      {ready && <MapNote text={text} />}

      <section
        ref={sheet}
        className="sheet"
        data-open={shown}
        data-hospital={hospital?.slug}
        tabIndex={-1}
        aria-label={hospital?.name ?? text.list}
        onPointerDown={touched}
        onKeyDown={touched}
      >
        <div
          className="sheet-head"
          onPointerDown={onDown}
          onPointerMove={(e) => from.current !== null && pull(e.clientY - from.current)}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <span className="grab" aria-hidden />
          <h1 className={hospital ? "sr-only" : undefined}>{text.title}</h1>
          {hospital ? (
            <>
              <h2>{hospital.name}</h2>
              <button type="button" className="shut" aria-label={text.close} onClick={close}>
                <Icon name="close" />
              </button>
            </>
          ) : (
            toggle(text.list, text.showMap)
          )}
        </div>
        <p className="sr-only" aria-live="polite">
          {hospital?.name}
        </p>

        {!ready && (
          <div className="sheet-status" aria-live="polite">
            {phase === "loading" ? (
              <p className="text-muted">{text.loading}</p>
            ) : (
              <>
                <p>{text.fallback}</p>
                <button
                  type="button"
                  className="btn btn-line"
                  onClick={() => {
                    setOpen(false);
                    retryMap();
                  }}
                >
                  {text.retry}
                </button>
              </>
            )}
          </div>
        )}

        {hospital ? (
          <>
            <WaitLine lang={lang} row={hospital} />
            <div className="sheet-do">
              <a
                href={routeHref(hospital)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                aria-label={`${t.route}: ${hospital.name}`}
              >
                <Icon name="route" />
                {t.route}
              </a>
              <a
                href={telHref(hospital.phone)}
                className="btn btn-line"
                aria-label={`${t.call}: ${hospital.name}, ${hospital.phone}`}
              >
                <Icon name="call" />
                {t.call}
              </a>
            </div>
            {toggle(text.more, text.less)}
            <div className="more">
              <p className="font-bold">{hospital.ages}</p>
              <p>{hospital.usualLong}</p>
              <p>{t.order}</p>
              <p>
                <strong>{hospital.address}.</strong> {hospital.entrance}
              </p>
              <p>
                <a href={telHref(hospital.phone)} className="link">
                  {hospital.phone}
                </a>
              </p>
              <Link href={`/${lang}/hospital/${hospital.slug}`} className="link">
                {text.details}
              </Link>
            </div>
          </>
        ) : (
          <>
            <p className="text-base text-muted">{t.order}</p>
            <ul className="more">
              {stops.map(({ row, meters }) => (
                <li key={row.slug} className="hospital">
                  <button type="button" onClick={() => selectHospital(row.slug)}>
                    <strong>{row.name}</strong>
                    <span>{row.ages}</span>
                    <WaitLine lang={lang} row={row} />
                  </button>
                  <p>
                    {row.address}
                    {meters !== null && <>, {t.straight(formatKm(meters, lang))}</>}
                  </p>
                  <a href={telHref(row.phone)} className="link" aria-label={`${t.call}: ${row.name}, ${row.phone}`}>
                    {row.phone}
                  </a>
                </li>
              ))}
              <li>
                <Locate lang={lang} />
              </li>
            </ul>
          </>
        )}
      </section>
    </>
  );
}
