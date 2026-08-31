function pluralPeople(count: number): string {
  return count === 1 ? "inimene" : "inimest";
}

export const et = {
  appTitle: "Tervishoiujärjekord",
  appTagline: "Erakorralise meditsiini ja perearstikeskuste koormus reaalajas",

  locationType: {
    hospital: "Haigla / erakorraline meditsiin",
    clinic: "Perearstikeskus",
    mfc: "Teenindusbüroo",
    post: "Postkontor",
  },

  status: {
    low: "Vaba",
    medium: "On järjekord",
    high: "Pikk ooteaeg",
    stale: "Värsked andmed puuduvad",
    "no-data": "Keegi pole veel märkinud",
  },

  // Rough, honest translation of a load level into a headline minute
  // estimate for the map pill / list cards — not a measured wait time
  // (nothing in the app collects one), so deliberately round numbers with
  // a "~" rather than false precision like "37 min".
  estimate: {
    label: (minutes: number) => `~${minutes} min`,
    none: "—",
  },

  // Freshness of the last report, independent of the load level itself —
  // see lib/aggregateStatus.ts's Confidence type.
  confidence: {
    mediumNote: "Võib olla veidi vananenud",
    lowNote: "Võis muutuda",
  },

  // Short glanceable labels for the map badge — the full words above are
  // too wide to fit in a pill marker.
  statusShort: {
    low: "vaba",
    medium: "on",
    high: "palju",
    stale: "?",
    "no-data": "—",
  },

  report: {
    prompt: "Milline on järjekord praegu?",
    submit: "Saada",
    submitting: "Saatmine…",
    success: "Aitäh! Sa aitasid järgmisi külastajaid.",
    updatedAgo: (minutes: number) => `Uuendatud ${minutes} min tagasi`,
    neverReported: "Ole esimene, kes märgib",
    // Framed as attributed, self-reported data, not as fact — this count
    // is what backs the displayed status, so it stays visible next to it
    // rather than being a click-to-reveal detail.
    reportsCountLastHour: (count: number) =>
      count < 3
        ? "vähe andmeid"
        : `${count} ${pluralPeople(count)} andis viimase tunni jooksul teada`,
  },

  geoCheck: {
    denied: "Asukohta ei õnnestunud tuvastada. Luba juurdepääs ja proovi uuesti.",
    unavailable: "Asukoht ei ole selles brauseris saadaval.",
    tooFar: (distanceM: number) =>
      `Oled sellest punktist liiga kaugel (${Math.round(distanceM)} m). Märkimine on võimalik asutuse lähedal.`,
    checking: "Kontrollime asukohta…",
  },

  rateLimit: {
    tooSoon: "Sa märkisid selle punkti hiljuti juba ära. Proovi hiljem uuesti.",
  },

  sidebar: {
    searchPlaceholder: "Otsi nime järgi",
    sortByStatus: "Staatuse järgi",
    sortByDistance: "Kauguse järgi",
    distanceUnavailable: "Kauguse järgi sortimiseks ei õnnestunud asukohta tuvastada.",
    noResults: "Midagi ei leitud",
    showDepartments: "Näita osakondi",
    mapTab: "Kaart",
    listTab: "Nimekiri",
  },

  notes: {
    placeholder: "Kommentaar (valikuline)",
    attachPhoto: "Lisa foto",
    photoAttached: "Foto lisatud",
    removePhoto: "Eemalda",
    recent: "Viimased märkused",
    empty: "Märkusi pole veel",
    minutesAgo: (minutes: number) => `${minutes} min tagasi`,
    addNoteLabel: "Jäta märkus",
  },

  theme: {
    system: "Süsteemi teema",
    light: "Hele teema",
    dark: "Tume teema",
    label: (current: string, next: string) => `${current}. Vajuta, et lülituda: ${next.toLowerCase()}.`,
  },

  location: {
    getDirections: "Kuva teekond",
    call: "Helista",
    close: "Sulge",
    sectionStatus: "Seis",
    sectionDepartments: "Osakonnad",
    sectionNotes: "Märkused",
    trend: "Märkimised viimase 6 tunni jooksul",
  },

  confirmation: {
    stillAccurate: "Ikka nii",
    noLongerAccurate: "Enam mitte",
    thanks: "Aitäh täpsustuse eest",
  },

  bestOption: {
    heading: (name: string) => `Parim valik praegu: ${name}`,
    distanceAway: (meters: number) =>
      meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`,
  },

  // Keyed by departments.slug — department display names live here, not in
  // the DB, so they switch with the rest of the interface.
  departments: {
    trauma: "Trauma / luumurrud",
    "internal-medicine": "Sisehaigused / üldine halb enesetunne",
    surgery: "Kirurgia",
  },

  landing: {
    headline: "Leia lühem järjekord",
    trustNote: "Külastajad uuendavad staatust ise, reaalajas",
    cta: "Ava kaart",
    todayCount: (count: number) => `Täna märkis end ${count} ${pluralPeople(count)}`,
    live: "Reaalajas",
    cityLabel: "Tallinn, Eesti",
  },

  // Väiksed vahelduvad laused kaardi legendi all / avalehel. Sõbralikud,
  // mitte hirmutavad — kerge nüanss, mitte terviseloeng.
  reminders: [
    "Käte pesemine tõesti aitab",
    "Hoia veidi distantsi, kui keegi köhib",
    "Joo ootamise ajal vett",
    "Aitäh, et aitad teistel end märkida",
    "Väike venitus on parem kui pidev istumine",
    "Enesetunne halveneb? Anna registratuuris teada",
    "Hoia telefon käepärast — seis muutub kiiresti",
    "Rahulik hingetõmme. Sa oled õiges kohas",
  ],

  chat: {
    launcherLabel: "Küsi abi",
    title: "Terviseabiline",
    disclaimer: "See ei ole meditsiiniline konsultatsioon ega asenda arsti.",
    privacyNote: "Ära jaga vestluses isikuandmeid (nimi, täpne aadress vms).",
    placeholder: "Kirjuta oma küsimus…",
    send: "Saada",
    emergencyBanner: "Eluohtlike sümptomite korral helista kohe 112.",
    rateLimited: "Bot on hetkel ülekoormatud, proovi minuti pärast uuesti.",
    genericError: "Midagi läks valesti. Proovi uuesti.",
    intro:
      "Tere! Võin aidata leida lähima haigla või rääkida läbi, mis su sümptomitega toimuda võib. Eluohtliku olukorra korral helista kohe 112.",
    close: "Sulge",
  },
} as const;

export type Dictionary = typeof et;
