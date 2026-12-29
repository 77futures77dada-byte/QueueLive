"use client";

import { useSyncExternalStore } from "react";
import type { Database } from "@/types/database";
import { getDeviceId } from "./deviceId";
import { BUCKET_LEVEL, FRESH_MINUTES, type Bucket, type StatusReport } from "./status";

const POLL_MS = 60_000;
/** Also named in the text `willSend`. */
export const UNDO_MS = 30_000;
export const MARK_LIMIT_MINUTES = 30;
const MARKS_KEY = "queuelive_marks";

function createStore<T>(initial: T) {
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
/** Known once a row has been read: migration 0011 adds the column. */
let hasBucketColumn = false;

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
    if (data.length) hasBucketColumn = "wait_bucket" in data[0];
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

// --- one-tap report ---------------------------------------------------------

export type MarkState =
  | { phase: "undoable" | "sending" | "sent"; bucket: Bucket }
  | { phase: "error"; bucket: Bucket; at: number }
  | { phase: "limited" };

const marks = createStore<Record<string, MarkState>>({});
const NO_MARKS: Record<string, MarkState> = {};
const pending = new Map<string, { bucket: Bucket; timer: ReturnType<typeof setTimeout> }>();

function readTimes(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(MARKS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function writeTime(locationId: string, time: number | null) {
  const times = readTimes();
  if (time === null) delete times[locationId];
  else times[locationId] = time;
  try {
    localStorage.setItem(MARKS_KEY, JSON.stringify(times));
  } catch {
    // Private mode without storage: the database limit still applies.
  }
}

function setMark(locationId: string, state: MarkState | null) {
  const next = { ...marks.get() };
  if (state) next[locationId] = state;
  else delete next[locationId];
  marks.set(next);
}

type NewReport = Database["public"]["Tables"]["queue_reports"]["Insert"];

const reportRow = (locationId: string, bucket: Bucket): NewReport => ({
  location_id: locationId,
  load_level: BUCKET_LEVEL[bucket],
  device_id: getDeviceId(),
});

/** Not sent: the person may report again, and `at` keeps the time of the tap. */
function fail(locationId: string, bucket: Bucket) {
  const at = readTimes()[locationId] ?? Date.now();
  writeTime(locationId, null);
  setMark(locationId, { phase: "error", bucket, at });
}

async function send(locationId: string, bucket: Bucket) {
  pending.delete(locationId);
  setMark(locationId, { phase: "sending", bucket });
  try {
    const { supabase } = await import("./supabase");
    const row = reportRow(locationId, bucket);
    let { error } = await supabase.from("queue_reports").insert({ ...row, wait_bucket: bucket });
    // PGRST204: migration 0011 has not been applied yet.
    if (error?.code === "PGRST204") ({ error } = await supabase.from("queue_reports").insert(row));

    if (error?.message.includes("rate_limited")) {
      setMark(locationId, { phase: "limited" });
      return;
    }
    if (error) throw error;
    setMark(locationId, { phase: "sent", bucket });
    void refresh();
  } catch {
    fail(locationId, bucket);
  }
}

/** Once more, without a second undo time. An old answer is not sent as a new one. */
export function retryMark(locationId: string): void {
  const state = marks.get()[locationId];
  if (state?.phase !== "error") return;
  if (Date.now() - state.at > MARK_LIMIT_MINUTES * 60_000) {
    setMark(locationId, null);
    return;
  }
  writeTime(locationId, state.at);
  void send(locationId, state.bucket);
}

/** The report leaves the phone only after the undo window, so undo needs no delete rights. */
export function mark(locationId: string, bucket: Bucket): void {
  if (pending.has(locationId)) return;
  const last = readTimes()[locationId];
  if (last && Date.now() - last < MARK_LIMIT_MINUTES * 60_000) {
    setMark(locationId, { phase: "limited" });
    return;
  }
  writeTime(locationId, Date.now());
  setMark(locationId, { phase: "undoable", bucket });
  pending.set(locationId, {
    bucket,
    timer: setTimeout(() => void send(locationId, bucket), UNDO_MS),
  });
}

export function undoMark(locationId: string): void {
  const waiting = pending.get(locationId);
  if (!waiting) return;
  clearTimeout(waiting.timer);
  pending.delete(locationId);
  writeTime(locationId, null);
  setMark(locationId, null);
}

/**
 * The page is closing or hidden: one plain request that outlives it, no second attempt.
 * shortcut: going to another site in the same tab within the undo time loses the report,
 * because the browser drops the CORS preflight. Worth a same-origin endpoint if that matters.
 */
function flush() {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  for (const [locationId, { bucket, timer }] of pending) {
    clearTimeout(timer);
    pending.delete(locationId);
    setMark(locationId, { phase: "sending", bucket });
    const row = reportRow(locationId, bucket);
    fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/queue_reports`, {
      method: "POST",
      keepalive: true,
      headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" },
      // Before migration 0011 the column is unknown and would sink the whole row.
      body: JSON.stringify(hasBucketColumn ? { ...row, wait_bucket: bucket } : row),
    })
      .then((response) => {
        if (!response.ok) throw new Error();
        setMark(locationId, { phase: "sent", bucket });
      })
      .catch(() => fail(locationId, bucket));
  }
}

let flushReady = false;
function subscribeMarks(listener: () => void) {
  if (!flushReady) {
    flushReady = true;
    window.addEventListener("pagehide", flush);
    window.addEventListener("online", () => Object.keys(marks.get()).forEach(retryMark));
    // On a phone, switching to a call or another app may be the last thing we hear.
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flush();
    });
  }
  return marks.subscribe(listener);
}

export function useMark(locationId: string): MarkState | null {
  const all = useSyncExternalStore(subscribeMarks, marks.get, () => NO_MARKS);
  return all[locationId] ?? null;
}
