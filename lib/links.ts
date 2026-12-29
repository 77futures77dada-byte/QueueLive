// Apart from the hospital facts, so that client code does not ship three languages of them.
import type { HospitalSlug } from "./hospitals";

/** The part of a hospital the browser needs, in one language. */
export interface HospitalRow {
  slug: HospitalSlug;
  dbId: string;
  name: string;
  mapName: string;
  translated: string;
  ages: string;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  usual: string;
  /** False when the hospital gives no figure and `usual` is a sentence that says so. */
  published: boolean;
}

export function telHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+") || digits.length <= 5) return `tel:${digits}`;
  return `tel:+372${digits}`;
}

export function routeHref(h: { lat: number; lng: number }): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`;
}
