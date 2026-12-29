"use client";

import { useSyncExternalStore } from "react";
import { getDeviceId, newId } from "./deviceId";
import { BUCKET_LEVEL, FRESH_MINUTES, type Bucket, type StatusReport } from "./status";

const POLL_MS = 60_000;
/** Also named in the text `limited`, and in migration 0011. */
const MARK_LIMIT_MINUTES = 30;
const MARKS_KEY = "queuelive_marks";
const UNSENT_KEY = "queuelive_unsent";

export function createStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next: T) {
      value = next;
      listeners.forEach((l) => l());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

// --- reports -------------------------------------------------------------

export interface Live {
  reports: StatusReport[];
  now: number;
}

const live = createStore<Live | null>(null);
const NO_LIVE = () => null;
let polling = false;

export async function refresh(): Promise<void> {
  try {
    const { supabase } = await import("./supabase");
    const cutoff = new Date(Date.now() - FRESH_MINUTES * 60_000).toISOString();
    const { data, error } = await supabase
      .from("queue_reports")
      .select("*")
      .gte("created_at", cutoff)
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw error;
    live.set({ reports: data, now: Date.now() });
  } catch {
    // Offline or no database. Keep what we have: age is recomputed, so it goes stale by itself.
    const previous = live.get();
    if (previous) live.set({ ...previous, now: Date.now() });
  }
}

function startPolling() {
  if (polling) return;
  polling = true;
  void refresh();
  setInterval(() => {
    if (document.visibilityState === "visible") void refresh();
  }, POLL_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void refresh();
  });
  window.addEventListener("online", () => void refresh());
}

function subscribeLive(listener: () => void) {
  startPolling();
  return live.subscribe(listener);
}

export function useLive(): Live | null {
  return useSyncExternalStore(subscribeLive, live.get, NO_LIVE);
}

// --- position: stays in memory, is never stored or sent ---------------------

export interface PositionState {
  coords: { lat: number; lng: number } | null;
  status: "idle" | "asking" | "denied";
}

const IDLE: PositionState = { coords: null, status: "idle" };
const position = createStore<PositionState>(IDLE);
let checkedPermission = false;

export function requestPosition(): void {
  if (!navigator.geolocation) {
    position.set({ coords: null, status: "denied" });
    return;
  }
  position.set({ ...position.get(), status: "asking" });
  navigator.geolocation.getCurrentPosition(
    (p) =>
      position.set({
        coords: { lat: p.coords.latitude, lng: p.coords.longitude },
        status: "idle",
      }),
    () => position.set({ coords: null, status: "denied" }),
    { timeout: 10_000, maximumAge: 300_000 }
  );
}

function subscribePosition(listener: () => void) {
  if (!checkedPermission) {
    checkedPermission = true;
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((p) => {
        if (p.state === "granted") requestPosition();
      })
      .catch(() => {});
  }
  return position.subscribe(listener);
}

export function usePosition(): PositionState {
  return useSyncExternalStore(subscribePosition, position.get, () => IDLE);
}

// --- the visitor's report ---------------------------------------------------

interface Mark {
  bucket: Bucket;
  /** The tap on "send", by this phone's clock. */
  at: number;
  id: string;
}
export type MarkState =
  /** "sent" only after the server has said so. */
  | ({ phase: "sending" | "error" | "sent" } & Mark)
  | { phase: "limited" | "expired" };

const marks = createStore<Record<string, MarkState>>({});
const NO_MARKS: Record<string, MarkState> = {};

function read<T>(key: string): Record<string, T> {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}");
  } catch {
    return {};
  }
}

function write<T>(key: string, locationId: string, value: T | null) {
  const all = read<T>(key);
  if (value === null) delete all[locationId];
  else all[locationId] = value;
  try {
    localStorage.setItem(key, JSON.stringify(all));
  } catch {
    // Private mode without storage: the database limit still applies.
  }
}

function setMark(locationId: string, state: MarkState) {
  // Kept until the server has confirmed it: a closed page sends it again on the next visit.
  const unsent = state.phase === "sending" || state.phase === "error";
  write(UNSENT_KEY, locationId, unsent ? { bucket: state.bucket, at: state.at, id: state.id } : null);
  if (state.phase === "sent") write(MARKS_KEY, locationId, Date.now());
  marks.set({ ...marks.get(), [locationId]: state });
}

async function send(locationId: string, report: Mark) {
  setMark(locationId, { phase: "sending", ...report });
  try {
    const { saveReport } = await import("./saveReport");
    const outcome = await saveReport(
      {
        id: report.id,
        location_id: locationId,
        load_level: BUCKET_LEVEL[report.bucket],
        wait_bucket: report.bucket,
        device_id: getDeviceId(),
      },
      report.at
    );
    if (outcome !== "saved") return setMark(locationId, { phase: outcome });
    setMark(locationId, { phase: "sent", ...report });
    void refresh();
  } catch {
    setMark(locationId, { phase: "error", ...report });
  }
}

/** The same report with the same id: the server stores it once. */
export function retryMark(locationId: string): void {
  const state = marks.get()[locationId];
  if (state?.phase === "error") void send(locationId, { bucket: state.bucket, at: state.at, id: state.id });
}

export function mark(locationId: string, bucket: Bucket): void {
  if (marks.get()[locationId]?.phase === "sending") return;
  const last = read<number>(MARKS_KEY)[locationId];
  if (last && Date.now() - last < MARK_LIMIT_MINUTES * 60_000) {
    setMark(locationId, { phase: "limited" });
    return;
  }
  void send(locationId, { bucket, at: Date.now(), id: newId() });
}

let resumed = false;
function subscribeMarks(listener: () => void) {
  if (!resumed) {
    resumed = true;
    for (const [locationId, unsent] of Object.entries(read<Mark>(UNSENT_KEY))) void send(locationId, unsent);
    window.addEventListener("online", () => Object.keys(marks.get()).forEach(retryMark));
  }
  return marks.subscribe(listener);
}

export function useMark(locationId: string): MarkState | null {
  const all = useSyncExternalStore(subscribeMarks, marks.get, () => NO_MARKS);
  return all[locationId] ?? null;
}
