"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLocale } from "@/lib/i18n/LocaleContext";

const WINDOW_HOURS = 6;
const BUCKET_MINUTES = 30;
const BUCKET_COUNT = (WINDOW_HOURS * 60) / BUCKET_MINUTES; // 12
// Below this many reports in the window there's no trend worth drawing —
// mirrors aggregateStatus's own "not much data" cutoff.
const MIN_REPORTS = 3;

const VIEW_W = 96;
const VIEW_H = 28;

interface Props {
  locationId: string;
  /** Sizing + color come from the parent (currentColor drives the stroke). */
  className?: string;
}

/** A tiny monochrome line of report volume over the last few hours — one
 * borrowed idea from the "city board" direction: not an interactive chart,
 * just a visual hint of whether a place is filling up or emptying out,
 * sitting next to the status hero. Fetches its own slice of queue_reports
 * because MapView only keeps the last ~75 min in memory. */
export function ReportSparkline({ locationId, className }: Props) {
  const { t } = useLocale();
  const [buckets, setBuckets] = useState<number[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const since = new Date(Date.now() - WINDOW_HOURS * 3_600_000);

    supabase
      .from("queue_reports")
      .select("created_at")
      .eq("location_id", locationId)
      .gte("created_at", since.toISOString())
      .then(({ data }) => {
        if (cancelled || !data) return;
        const start = since.getTime();
        const next = new Array<number>(BUCKET_COUNT).fill(0);
        for (const row of data) {
          const idx = Math.floor(
            (new Date(row.created_at).getTime() - start) / (BUCKET_MINUTES * 60_000)
          );
          if (idx >= 0 && idx < BUCKET_COUNT) next[idx] += 1;
        }
        setBuckets(next);
      });

    return () => {
      cancelled = true;
    };
  }, [locationId]);

  if (!buckets) return null;

  const total = buckets.reduce((sum, n) => sum + n, 0);
  if (total < MIN_REPORTS) return null;

  const max = Math.max(...buckets, 1);
  const points = buckets.map((value, i) => {
    const x = (i / (BUCKET_COUNT - 1)) * VIEW_W;
    const y = VIEW_H - 1 - (value / max) * (VIEW_H - 2);
    return [x, y] as const;
  });

  const line = points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${VIEW_W} ${VIEW_H} L0 ${VIEW_H} Z`;
  const [lastX, lastY] = points[points.length - 1];

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className={className}
      role="img"
      aria-label={t.location.trend}
    >
      <path d={area} fill="currentColor" fillOpacity={0.08} />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastX} cy={lastY} r={1.8} fill="currentColor" />
    </svg>
  );
}
