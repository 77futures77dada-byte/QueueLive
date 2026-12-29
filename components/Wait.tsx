"use client";

import { ago, formatTime, liveText } from "@/lib/i18n/live";
import { useLive } from "@/lib/live";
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

/** One line for lists: a fresh wait if there is one, else the official usual wait. */
export function WaitLine({
  lang,
  dbId,
  usual,
  published,
}: {
  lang: Locale;
  dbId: string;
  usual: string;
  published: boolean;
}) {
  const t = liveText[lang];
  const { status, now } = useStatus(dbId);
  const wait = currentWait(status);

  if (!status || !wait) {
    const visitors = status?.visitors;
    return (
      <span className="block">
        {published ? (
          <span className="wait wait-big">
            <Icon name="wait" size={28} />
            <span>
              {t.usually} <span className="whitespace-nowrap">{usual}</span>
            </span>
          </span>
        ) : (
          <span className="wait">
            <Icon name="wait" size={24} />
            {usual}
          </span>
        )}
        {visitors && (
          <span className="block text-base text-muted">
            {t.reports(visitors.count)}, {ago(visitors.lastAt, now, lang)}
          </span>
        )}
      </span>
    );
  }
  return (
    <span className="block">
      <span className="wait wait-big">
        <Gauge level={gaugeLevel(wait)} />
        <span key={wait} className="flip">
          {t.nowLabel} {t.waits[wait]}
        </span>
      </span>
      <span className="block text-base text-muted">
        {status.staff
          ? t.staff(formatTime(status.staff.at, lang))
          : status.visitors &&
            `${t.reports(status.visitors.count)}, ${ago(status.visitors.lastAt, now, lang)}`}
      </span>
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
            <p className="text-muted">{t.staff(formatTime(staff.at, lang))}</p>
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
