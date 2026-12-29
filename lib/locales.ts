// Apart from the dictionaries, so that client code can import it without them.
export const LOCALES = ["et", "ru", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export type Localized = Record<Locale, string>;

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
