const STORAGE_KEY = "queuelive_device_id";

/** Anonymous, locally-generated id used to attribute reports and rate-limit
 * submissions. Not an auth mechanism — a client can always fabricate a new
 * one, so this only filters accidental/naive spam, not a determined actor. */
export function getDeviceId(): string {
  if (typeof window === "undefined") {
    throw new Error("getDeviceId can only be called in the browser");
  }

  const existing = window.localStorage.getItem(STORAGE_KEY);
  if (existing) return existing;

  const id = newId();
  window.localStorage.setItem(STORAGE_KEY, id);
  return id;
}

/** A random UUID. `crypto.randomUUID` is missing on http:// pages, e.g. on a phone beside `next start`. */
export function newId(): string {
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}
