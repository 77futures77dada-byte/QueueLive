import type { QueueReport } from "../types/database";

/** Older than this is never shown as current. */
export const FRESH_MINUTES = 120;
/** One report never changes the status: it takes this many different devices. */
export const MIN_VISITORS = 2;
/** created_at can be set by the sender, so a row from the future must not stay fresh forever. */
const CLOCK_SKEW_MINUTES = 5;

export type Bucket = "lt1" | "1to3" | "3to5" | "gt5";
export type Level = QueueReport["load_level"];
/** What the interface shows. "gt3" is the "high" level without the exact answer. */
export type WaitKey = Bucket | "gt3";

export const BUCKETS: Bucket[] = ["lt1", "1to3", "3to5", "gt5"];

/** load_level is hours: low is under 1, medium is 1-3, high is over 3. */
export const BUCKET_LEVEL: Record<Bucket, Level> = {
  lt1: "low",
  "1to3": "medium",
  "3to5": "high",
  gt5: "high",
};
const LEVEL_KEY: Record<Level, WaitKey> = { low: "lt1", medium: "1to3", high: "gt3" };
const RANK: Record<WaitKey, number> = { lt1: 0, "1to3": 1, gt3: 2, "3to5": 2, gt5: 3 };

export interface HospitalStatus {
  staff: { wait: WaitKey; at: string } | null;
  visitors: { count: number; lastAt: string; wait: WaitKey | null } | null;
}

export type StatusReport = Pick<
  QueueReport,
  "location_id" | "load_level" | "source" | "device_id" | "created_at"
> & { wait_bucket?: string | null };

export function keyOf(report: StatusReport): WaitKey {
  const bucket = report.wait_bucket;
  return BUCKETS.find((b) => b === bucket) ?? LEVEL_KEY[report.load_level];
}

export function hospitalStatus(
  reports: StatusReport[],
  locationId: string,
  now: number
): HospitalStatus {
  const fresh = reports
    .filter((r) => {
      const age = (now - Date.parse(r.created_at)) / 60_000;
      return r.location_id === locationId && age <= FRESH_MINUTES && age >= -CLOCK_SKEW_MINUTES;
    })
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));

  const staff = fresh.find((r) => r.source === "staff");

  const byDevice = new Map<string, StatusReport>();
  for (const r of fresh) {
    if (r.source === "public" && !byDevice.has(r.device_id)) byDevice.set(r.device_id, r);
  }
  const visitors = [...byDevice.values()];
  // Upper median: with two different answers show the longer one, never promise a short wait.
  const keys = visitors.map(keyOf).sort((a, b) => RANK[a] - RANK[b]);

  return {
    staff: staff ? { wait: keyOf(staff), at: staff.created_at } : null,
    visitors: visitors.length
      ? {
          count: visitors.length,
          lastAt: visitors[0].created_at,
          wait: visitors.length >= MIN_VISITORS ? keys[Math.floor(keys.length / 2)] : null,
        }
      : null,
  };
}

/** The one value that represents the hospital right now, or null for "use the official usual wait". */
export function currentWait(status: HospitalStatus | null): WaitKey | null {
  return status?.staff?.wait ?? status?.visitors?.wait ?? null;
}

export function gaugeLevel(wait: WaitKey): 1 | 2 | 3 {
  return Math.min(3, RANK[wait] + 1) as 1 | 2 | 3;
}
