"use client";

import { useState } from "react";
import { mark, retryMark, useMark } from "@/lib/live";
import { liveText } from "@/lib/i18n/live";
import type { Locale } from "@/lib/locales";
import { BUCKETS, type Bucket } from "@/lib/status";
import { Icon } from "./Signs";

/**
 * One question, no sign-up. The answer is chosen first and sent by a second tap:
 * a visitor cannot take a report back. "Thank you" only after the server has it.
 */
export default function MarkWait({ lang, dbId }: { lang: Locale; dbId: string }) {
  const t = liveText[lang];
  const state = useMark(dbId);
  const [chosen, setChosen] = useState<Bucket | null>(null);

  return (
    <div className="panel" aria-live="polite">
      {state?.phase === "sent" ? (
        <p className="flex items-center gap-4">
          <span className="grid size-16 flex-none place-items-center rounded-full bg-primary text-white">
            <Icon name="check" size={40} />
          </span>
          <span>
            <strong className="block text-[26px] leading-tight">{t.thanks}</strong>
            <span className="text-muted">
              {t.buckets[state.bucket]}. {t.sent}
            </span>
          </span>
        </p>
      ) : state?.phase === "sending" ? (
        <p>
          <strong className="block text-[26px] leading-tight">{t.sending}</strong>
          <span className="text-muted">{t.buckets[state.bucket]}</span>
        </p>
      ) : state?.phase === "error" ? (
        <div className="grid gap-4">
          <p>
            <strong className="block text-[26px] leading-tight">{t.error}</strong>
            <span className="text-muted">
              {t.buckets[state.bucket]}. {t.errorNote}
            </span>
          </p>
          <button type="button" className="btn" onClick={() => retryMark(dbId)}>
            {t.retry}
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          <div>
            <h2>{t.markQuestion}</h2>
            <p className="mt-1 text-muted">{t.markNote}</p>
          </div>
          {state?.phase === "limited" ? (
            <p className="font-semibold">{t.limited}</p>
          ) : (
            <>
              {state?.phase === "expired" && <p className="font-semibold">{t.expired}</p>}
              <div className="grid gap-2.5 min-[360px]:grid-cols-2">
                {BUCKETS.map((bucket) => (
                  <button
                    key={bucket}
                    type="button"
                    className="btn btn-line px-2"
                    aria-pressed={chosen === bucket}
                    onClick={() => setChosen(bucket)}
                  >
                    {t.buckets[bucket]}
                  </button>
                ))}
              </div>
              <button type="button" className="btn" disabled={!chosen} onClick={() => chosen && mark(dbId, chosen)}>
                {t.send}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
