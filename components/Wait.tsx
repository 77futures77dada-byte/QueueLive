"use client";

import { ago, formatTime, liveText } from "@/lib/i18n/live";
import { useLive } from "@/lib/live";
import type { HospitalRow } from "@/lib/links";
import type { Locale } from "@/lib/locales";
import { currentWait, gaugeLevel, hospitalStatus, type HospitalStatus } from "@/lib/status";
import { Gauge, Icon } from "./Signs";

export function useStatus(dbId: string): { status: HospitalStatus | null; now: number } {
  const live = useLive();
  return {
    status: live && hospitalStatus(live.reports, dbId, live.now),
    now: live?.now ?? 0,
  };
}

/**
 * The wait in every list: a fresh one if there is one, else the official usual wait.
 * The age of the report stands instead of the word "now": a number without an age
 * looks like a promise.
 */
export function WaitLine({ lang, row }: { lang: Locale; row: HospitalRow }) {
  const t = liveText[lang];
  const { status, now } = useStatus(row.dbId);
  const wait = currentWait(status);
  const { staff, visitors } = status ?? {};
  return (
    <span className="block">
      <span className={wait || row.published ? "wait wait-big" : "wait"}>
        {wait ? <Gauge level={gaugeLevel(wait)} /> : <Icon name="wait" size={28} />}
        {wait ? (
          <span key={wait} className="flip">
            {t.visitorsWait(t.waits[wait])}
          </span>
        ) : row.published ? (
          <span>
            {t.usually} <span className="whitespace-nowrap">{row.usual}</span>
          </span>
        ) : (
          row.usual
        )}
      </span>
      {(staff || visitors) && (
        <span className="block text-base text-muted">
          {ago((staff?.at ?? visitors?.lastAt)!, now, lang)}, {staff ? t.byStaff : t.reports(visitors!.count)}
        </span>
      )}
    </span>
  );
}

/** Hospital page: staff first, then visitors, and the official usual wait always stays. */
export function WaitPanel({
  lang,
  dbId,
  official,
  url,
  source,
}: {
  lang: Locale;
  dbId: string;
  official: string;
  url: string;
  source: string;
}) {
  const t = liveText[lang];
  const { status, now } = useStatus(dbId);
  const staff = status?.staff;
  const visitors = status?.visitors;

  return (
    <div className="grid gap-4">
      <div aria-live="polite" className="grid gap-4 empty:hidden">
        {currentWait(status) && (
          <p className="badge justify-self-start">
            <span className="size-2.5 rounded-full bg-accent" aria-hidden />
            {t.realtime}
          </p>
        )}
        {staff && (
          <div>
            <p className="wait wait-big">
              <Gauge level={gaugeLevel(staff.wait)} />
              <span key={staff.wait} className="flip">
                {t.waits[staff.wait]}
              </span>
            </p>
            <p className="text-muted">
              {t.staff(formatTime(staff.at, lang))}, {ago(staff.at, now, lang)}
            </p>
          </div>
        )}
        {visitors && (
          <div>
            {visitors.wait && (
              <p className={staff ? "wait" : "wait wait-big"}>
                <Gauge level={gaugeLevel(visitors.wait)} />
                <span key={visitors.wait} className="flip">
                  {t.visitorsWait(t.waits[visitors.wait])}
                </span>
              </p>
            )}
            <p className={visitors.wait ? "text-muted" : "font-semibold"}>
              {t.reports(visitors.count)}, {ago(visitors.lastAt, now, lang)}
            </p>
            {!visitors.wait && <p className="text-muted">{t.oneReport}</p>}
          </div>
        )}
        {status && !staff && !visitors && <p className="text-muted">{t.noFresh}</p>}
      </div>
      <p>
        <strong>{official}</strong>{" "}
        <a href={url} target="_blank" rel="noopener noreferrer" className="link">
          {source}
        </a>
      </p>
    </div>
  );
}
