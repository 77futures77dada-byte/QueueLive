import type { Locale } from "../locales";

const HOURS: Record<Locale, [RegExp, string]> = {
  et: [/tun(?:di|ni|d)$/, "t"],
  ru: [/час(?:ов|а)?$/, "ч"],
  en: [/hours?$/, "h"],
};

/** "3–6 hours" as "3–6 h" for a label on the map. The figure itself is never touched. */
export function shortHours(text: string, lang: Locale): string {
  return text.replace(...HOURS[lang]);
}
