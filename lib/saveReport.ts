import { supabase } from "./supabase";
import type { LoadLevel } from "@/types/database";

/** Also in migration 0011: an older answer says nothing about the queue now. */
const MAX_AGE_SECONDS = 30 * 60;
/** After this the person sees "not sent" instead of an endless "sending". */
const PATIENCE_MS = 15_000;

export type Outcome = "saved" | "limited" | "expired";

export interface NewReport {
  /** Made on the phone at the tap: the same report sent again is stored once. */
  id: string;
  location_id: string;
  load_level: LoadLevel;
  device_id: string;
  source?: "staff";
  wait_bucket?: string;
}

/** The phone's clock may be wrong, but the time between two looks at it is right. */
const ageOf = (tappedAt: number) => Math.max(0, Math.round((Date.now() - tappedAt) / 1000));
const patience = () => AbortSignal.timeout(PATIENCE_MS);

/** An answer of the server that another try would not change. */
function refusal(error: { message: string }): Outcome | null {
  if (error.message.includes("rate_limited")) return "limited";
  if (error.message.includes("too_old")) return "expired";
  return null;
}

/** Throws when nobody knows whether the report has arrived: then the same one is sent again. */
export async function saveReport(report: NewReport, tappedAt: number): Promise<Outcome> {
  const age_seconds = ageOf(tappedAt);
  if (age_seconds > MAX_AGE_SECONDS) return "expired";

  let { error } = await supabase
    .from("queue_reports")
    .insert({ ...report, age_seconds })
    .abortSignal(patience());
  // PGRST204: migration 0011 has not been applied yet, the new columns are unknown.
  if (error?.code === "PGRST204") {
    const { id, location_id, load_level, device_id, source } = report;
    const old = { id, location_id, load_level, device_id, source };
    // The server's own time is better, unless the report is late.
    const late = age_seconds > 5 ? { created_at: new Date(tappedAt).toISOString() } : {};
    ({ error } = await supabase
      .from("queue_reports")
      .insert({ ...old, ...late })
      .abortSignal(patience()));
  }
  if (!error) return "saved";

  // This id is there already. It is ours only if the hospital and the source are the same.
  if (error.code === "23505") {
    const { data } = await supabase
      .from("queue_reports")
      .select("location_id, source")
      .eq("id", report.id)
      .abortSignal(patience())
      .maybeSingle();
    if (data?.location_id === report.location_id && data.source === (report.source ?? "public"))
      return "saved";
  }
  const refused = refusal(error);
  if (refused) return refused;
  throw error;
}

/** Writes through the link's token. `at` is the time that the visitors will see. */
export async function saveStaffReport(
  token: string,
  report: Omit<NewReport, "device_id" | "source">,
  tappedAt: number
): Promise<{ outcome: Outcome; at: string }> {
  const { data, error } = await supabase
    .rpc("staff_report", {
      p_token: token,
      p_level: report.load_level,
      p_id: report.id,
      p_age_seconds: ageOf(tappedAt),
    })
    .abortSignal(patience());
  if (!error) return { outcome: "saved", at: data };
  const at = new Date(tappedAt).toISOString();
  // PGRST202: the function comes with migration 0011. Until then, write as before.
  if (error.code === "PGRST202") {
    const device_id = `staff-kiosk:${report.location_id}`;
    return { outcome: await saveReport({ ...report, device_id, source: "staff" }, tappedAt), at };
  }
  const refused = refusal(error);
  if (refused) return { outcome: refused, at };
  throw error;
}
