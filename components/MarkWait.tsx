"use client";

import { mark, retryMark, undoMark, useMark } from "@/lib/live";
import { liveText } from "@/lib/i18n/live";
import type { Locale } from "@/lib/locales";
import { BUCKETS } from "@/lib/status";
import { Icon } from "./Signs";

/** One question, one tap, no sign-up. */
export default function MarkWait({ lang, dbId }: { lang: Locale; dbId: string }) {
  const t = liveText[lang];
  const state = useMark(dbId);
  const thanked =
    state?.phase === "undoable" || state?.phase === "sending" || state?.phase === "sent";

  return (
    <div className="panel" aria-live="polite">
      {thanked ? (
        <div className="grid gap-4">
          <p className="flex items-center gap-4">
            <span className="grid size-16 place-items-center rounded-full bg-primary text-white">
              <Icon name="check" size={40} />
            </span>
            <span>
              <strong className="block text-[26px] leading-tight">{t.thanks}</strong>
              <span className="text-muted">
                {t.buckets[state.bucket]}.{" "}
                {state.phase === "undoable" ? t.willSend : state.phase === "sending" ? t.sending : t.sent}
              </span>
            </span>
          </p>
          {state.phase === "undoable" && (
            <button type="button" className="btn btn-line" onClick={() => undoMark(dbId)}>
              {t.undo}
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          <div>
            <h2>{t.markQuestion}</h2>
            <p className="mt-1 text-muted">{t.markNote}</p>
          </div>
          {state?.phase === "limited" && <p className="font-semibold">{t.limited}</p>}
          {state?.phase === "error" && (
            <div className="grid gap-3">
              <p className="font-semibold">{t.error}</p>
              <button type="button" className="btn" onClick={() => retryMark(dbId)}>
                {t.retry}
              </button>
            </div>
          )}
          {!state && (
            <div className="grid grid-cols-2 gap-2.5">
              {BUCKETS.map((bucket) => (
                <button
                  key={bucket}
                  type="button"
                  className="btn btn-line"
                  onClick={() => mark(dbId, bucket)}
                >
                  {t.buckets[bucket]}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
