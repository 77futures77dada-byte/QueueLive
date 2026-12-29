import { en } from "./en";
import { et } from "./et";
import { ru } from "./ru";
import type { Locale } from "../locales";

export { isLocale, LOCALES, type Locale, type Localized } from "../locales";

export type Dictionary = typeof et;

export const dictionaries: Record<Locale, Dictionary> = { et, ru, en };
