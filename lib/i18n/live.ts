import type { Locale } from "../locales";
import type { Bucket, WaitKey } from "../status";

// Strings the browser needs after loading. Kept apart so that client code
// does not ship the full dictionaries of three languages.

interface LiveText {
  waits: Record<WaitKey, string>;
  buckets: Record<Bucket, string>;
  usually: string;
  unpublished: string;
  nowLabel: string;
  realtime: string;
  staff: (time: string) => string;
  reports: (n: number) => string;
  ago: (minutes: number) => string;
  noFresh: string;
  visitorsWait: (wait: string) => string;
  oneReport: string;
  order: string;
  distance: string;
  distanceAsking: string;
  distanceDenied: string;
  straight: (km: string) => string;
  markQuestion: string;
  markNote: string;
  thanks: string;
  undo: string;
  willSend: string;
  sending: string;
  sent: string;
  limited: string;
  error: string;
  retry: string;
  route: string;
  call: string;
}

const plural = (locale: string, forms: Partial<Record<Intl.LDMLPluralRule, string>>) => {
  const rules = new Intl.PluralRules(locale);
  return (n: number) => `${n} ${forms[rules.select(n)] ?? forms.other}`;
};

const etReports = plural("et", { one: "märge", other: "märget" });
const ruReports = plural("ru", { one: "отметка", few: "отметки", many: "отметок", other: "отметки" });
const enReports = plural("en", { one: "report", other: "reports" });

const hoursMinutes = (minutes: number, h: string, m: string) =>
  minutes < 60 ? `${minutes} ${m}` : `${Math.floor(minutes / 60)} ${h}${minutes % 60 ? ` ${minutes % 60} ${m}` : ""}`;

export const liveText: Record<Locale, LiveText> = {
  et: {
    waits: { lt1: "alla 1 tunni", "1to3": "1–3 tundi", "3to5": "3–5 tundi", gt3: "üle 3 tunni", gt5: "üle 5 tunni" },
    buckets: { lt1: "Alla 1 tunni", "1to3": "1–3 tundi", "3to5": "3–5 tundi", gt5: "Üle 5 tunni" },
    usually: "Tavaliselt",
    unpublished: "aega ei avaldata",
    nowLabel: "Praegu",
    realtime: "Reaalajas",
    staff: (time) => `Haigla personal, kell ${time}`,
    reports: etReports,
    ago: (m) => (m < 1 ? "just nüüd" : `${hoursMinutes(m, "t", "min")} tagasi`),
    noFresh: "Viimase 2 tunni kohta märkeid ei ole.",
    visitorsWait: (wait) => `Inimesed ootavad ${wait}`,
    oneReport: "Üks märge ei muuda haigla seisu.",
    order: "Vastuvõtu järjekorra määrab seisundi raskus.",
    distance: "Näita kaugust",
    distanceAsking: "Otsin asukohta",
    distanceDenied: "Asukohta ei õnnestunud leida. Nimekiri töötab ka ilma selleta.",
    straight: (km) => `${km} km linnulennult`,
    markQuestion: "Kui kaua oled juba oodanud?",
    markNote: "Üks vajutus, ilma registreerimata. Aitab teisi.",
    thanks: "Aitäh",
    undo: "Võta tagasi",
    willSend: "Saadame 30 sekundi pärast. Seni saad tagasi võtta.",
    sending: "Saadame märget",
    sent: "Sinu märge on salvestatud.",
    limited: "Oled siin juba märkinud. Uuesti saab 30 minuti pärast.",
    error: "Märge ei läinud teele. Saadame uuesti, kui internet on tagasi.",
    retry: "Proovi uuesti",
    route: "Teekond",
    call: "Helista",
  },
  ru: {
    waits: { lt1: "до 1 часа", "1to3": "1–3 часа", "3to5": "3–5 часов", gt3: "больше 3 часов", gt5: "больше 5 часов" },
    buckets: { lt1: "До 1 часа", "1to3": "1–3 часа", "3to5": "3–5 часов", gt5: "Больше 5 часов" },
    usually: "Обычно",
    unpublished: "время не публикуют",
    nowLabel: "Сейчас",
    realtime: "Реальное время",
    staff: (time) => `Персонал больницы, в ${time}`,
    reports: ruReports,
    ago: (m) => (m < 1 ? "только что" : `${hoursMinutes(m, "ч", "мин")} назад`),
    noFresh: "За последние 2 часа отметок нет.",
    visitorsWait: (wait) => `Люди ждут ${wait}`,
    oneReport: "Одна отметка не меняет статус больницы.",
    order: "Порядок приёма определяет тяжесть состояния.",
    distance: "Показать расстояние",
    distanceAsking: "Ищу, где вы",
    distanceDenied: "Не получилось узнать, где вы. Список работает и без этого.",
    straight: (km) => `${km} км по прямой`,
    markQuestion: "Сколько вы уже ждёте?",
    markNote: "Одно нажатие, без регистрации. Это поможет другим.",
    thanks: "Спасибо",
    undo: "Отменить",
    willSend: "Отправим через 30 секунд. Пока можно отменить.",
    sending: "Отправляем отметку",
    sent: "Ваша отметка сохранена.",
    limited: "Вы уже отметили эту больницу. Снова можно через 30 минут.",
    error: "Отметка не отправилась. Отправим снова, когда появится интернет.",
    retry: "Ещё раз",
    route: "Маршрут",
    call: "Позвонить",
  },
  en: {
    waits: { lt1: "under 1 hour", "1to3": "1–3 hours", "3to5": "3–5 hours", gt3: "over 3 hours", gt5: "over 5 hours" },
    buckets: { lt1: "Under 1 hour", "1to3": "1–3 hours", "3to5": "3–5 hours", gt5: "Over 5 hours" },
    usually: "Usually",
    unpublished: "time not published",
    nowLabel: "Now",
    realtime: "Real time",
    staff: (time) => `Hospital staff, at ${time}`,
    reports: enReports,
    ago: (m) => (m < 1 ? "just now" : `${hoursMinutes(m, "h", "min")} ago`),
    noFresh: "No reports in the last 2 hours.",
    visitorsWait: (wait) => `People are waiting ${wait}`,
    oneReport: "One report does not change the hospital's status.",
    order: "The order depends on how serious the condition is.",
    distance: "Show distance",
    distanceAsking: "Finding where you are",
    distanceDenied: "Could not find where you are. The list works without it.",
    straight: (km) => `${km} km in a straight line`,
    markQuestion: "How long have you been waiting?",
    markNote: "One tap, no sign-up. It helps others.",
    thanks: "Thank you",
    undo: "Undo",
    willSend: "We send it in 30 seconds. Until then you can undo.",
    sending: "Sending your report",
    sent: "Your report is saved.",
    limited: "You have already reported here. You can again in 30 minutes.",
    error: "The report was not sent. We will try again when the internet is back.",
    retry: "Try again",
    route: "Directions",
    call: "Call",
  },
};

const INTL: Record<Locale, string> = { et: "et-EE", ru: "ru-RU", en: "en-GB" };

export function formatTime(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleTimeString(INTL[locale], {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Tallinn",
  });
}

export function ago(iso: string, now: number, locale: Locale): string {
  return liveText[locale].ago(Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000)));
}

export function formatKm(meters: number, locale: Locale): string {
  const km = meters / 1000;
  return km.toLocaleString(INTL[locale], { maximumFractionDigits: km < 10 ? 1 : 0 });
}
