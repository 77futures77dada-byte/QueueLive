"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { distanceMeters } from "@/lib/geo";
import { routeHref, telHref, type HospitalRow } from "@/lib/links";
import { formatKm, liveText } from "@/lib/i18n/live";
import { requestPosition, usePosition } from "@/lib/live";
import type { Locale } from "@/lib/locales";
import { Icon } from "./Signs";
import { WaitLine } from "./Wait";

/** Hospitals as stops on the path. Nearest first once the person shares a location. */
export default function HospitalRows({
  lang,
  rows,
  actions = false,
  locate = false,
  morph = true,
}: {
  lang: Locale;
  rows: HospitalRow[];
  /** Route and call buttons right in the list. */
  actions?: boolean;
  /** Show the "show distance" button. */
  locate?: boolean;
  /** Off for a second list on the same page: a transition name must be unique. */
  morph?: boolean;
}) {
  const t = liveText[lang];
  const { coords, status } = usePosition();
  const stops = rows.map((row) => ({ row, meters: coords && distanceMeters(coords, row) }));
  if (coords) stops.sort((a, b) => (a.meters ?? 0) - (b.meters ?? 0));

  return (
    <>
      <ul className="contents">
        {stops.map(({ row, meters }) => (
          <li key={row.slug} className="stop">
            <span className="node">
              <Icon name="pin" size={24} />
            </span>
            <ViewTransition name={morph ? `place-${row.slug}` : "auto"} share="morph" default="none">
              <div className="panel grid gap-3">
                <Link href={`/${lang}/hospital/${row.slug}`} className="place">
                  <strong>{row.name}</strong>
                  <span className="mt-1 block text-base text-muted">
                    {row.translated} · {row.ages}
                  </span>
                  {meters !== null && (
                    <span className="block text-base font-semibold">
                      {t.straight(formatKm(meters, lang))}
                    </span>
                  )}
                  <span className="mt-2 block">
                    <WaitLine lang={lang} dbId={row.dbId} usual={row.usual} />
                  </span>
                </Link>
                {actions && (
                  <div className="pair">
                    <a
                      href={routeHref(row)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn"
                      aria-label={`${t.route}: ${row.name}`}
                    >
                      <Icon name="route" />
                      {t.route}
                    </a>
                    <a
                      href={telHref(row.phone)}
                      className="btn btn-line"
                      aria-label={`${t.call}: ${row.name}, ${row.phone}`}
                    >
                      <Icon name="call" />
                      {row.phone}
                    </a>
                  </div>
                )}
              </div>
            </ViewTransition>
          </li>
        ))}
      </ul>
      {locate && !coords && (
        <div className="stop tail">
          <span />
          <div aria-live="polite">
            {status === "denied" ? (
              <p className="text-muted">{t.distanceDenied}</p>
            ) : (
              <button
                type="button"
                onClick={requestPosition}
                disabled={status === "asking"}
                className="btn btn-line w-full"
              >
                <Icon name="pin" />
                {status === "asking" ? t.distanceAsking : t.distance}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
