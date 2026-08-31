function pluralPeople(count: number): string {
  return count === 1 ? "person" : "people";
}

export const en = {
  appTitle: "Health Queue",
  appTagline: "Live wait times at ERs and clinics",

  locationType: {
    hospital: "Hospital / ER",
    clinic: "Clinic",
    mfc: "Service office",
    post: "Post office",
  },

  status: {
    low: "Short wait",
    medium: "There's a queue",
    high: "Long wait",
    stale: "No fresh data",
    "no-data": "No reports yet",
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
    mediumNote: "Might be slightly outdated",
    lowNote: "Could have changed",
  },

  // Short glanceable labels for the map badge — the full words above are
  // too wide to fit in a pill marker.
  statusShort: {
    low: "short",
    medium: "some",
    high: "long",
    stale: "?",
    "no-data": "—",
  },

  report: {
    prompt: "What's the queue like right now?",
    submit: "Submit",
    submitting: "Submitting…",
    success: "Thanks! You just helped the next people in line.",
    updatedAgo: (minutes: number) => `Updated ${minutes} min ago`,
    neverReported: "Be the first to check in",
    // Framed as attributed, self-reported data ("reported"), not as fact —
    // this count is what backs the displayed status, so it stays visible
    // next to it rather than being a click-to-reveal detail.
    reportsCountLastHour: (count: number) =>
      count < 3
        ? "not much data"
        : `${count} ${pluralPeople(count)} reported in the last hour`,
  },

  geoCheck: {
    denied: "Couldn't get your location. Allow access and try again.",
    unavailable: "Geolocation isn't available in this browser.",
    tooFar: (distanceM: number) =>
      `You're too far from this location (${Math.round(distanceM)} m). Check-ins only work near the facility.`,
    checking: "Checking your location…",
  },

  rateLimit: {
    tooSoon: "You already checked in here recently. Try again later.",
  },

  sidebar: {
    searchPlaceholder: "Search by name",
    sortByStatus: "By status",
    sortByDistance: "By distance",
    distanceUnavailable: "Couldn't get your location to sort by distance.",
    noResults: "Nothing found",
    showDepartments: "Show departments",
    mapTab: "Map",
    listTab: "List",
  },

  notes: {
    placeholder: "Comment (optional)",
    attachPhoto: "Attach photo",
    photoAttached: "Photo attached",
    removePhoto: "Remove",
    recent: "Recent notes",
    empty: "No notes yet",
    minutesAgo: (minutes: number) => `${minutes} min ago`,
    addNoteLabel: "Leave a note",
  },

  theme: {
    system: "System theme",
    light: "Light theme",
    dark: "Dark theme",
    label: (current: string, next: string) => `${current}. Tap to switch to ${next.toLowerCase()}.`,
  },

  location: {
    getDirections: "Get directions",
    call: "Call",
    close: "Close",
    sectionStatus: "Status",
    sectionDepartments: "Departments",
    sectionNotes: "Notes",
    trend: "Reports over the last 6 hours",
  },

  confirmation: {
    stillAccurate: "Still accurate",
    noLongerAccurate: "No longer accurate",
    thanks: "Thanks for the update",
  },

  bestOption: {
    heading: (name: string) => `Best option right now: ${name}`,
    distanceAway: (meters: number) =>
      meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`,
  },

  // Keyed by departments.slug — department display names live here, not in
  // the DB, so they switch with the rest of the interface.
  departments: {
    trauma: "Trauma / fractures",
    "internal-medicine": "Internal medicine / general illness",
    surgery: "Surgery",
  },

  landing: {
    headline: "Find the shortest wait",
    trustNote: "Visitors update the status themselves, in real time",
    cta: "Open the map",
    todayCount: (count: number) => `${count} ${pluralPeople(count)} checked in today`,
    live: "Live",
    cityLabel: "Tallinn, Estonia",
  },

  // Small rotating one-liners shown under the map legend / on the landing.
  // Friendly, never alarming — a light touch, not health lectures.
  reminders: [
    "Washing your hands really does help",
    "Give a wide berth to anyone coughing",
    "Sip some water while you wait",
    "Thanks for helping others check in",
    "A short stretch beats sitting the whole time",
    "Feeling worse? Let the reception desk know",
    "Keep your phone handy — the status moves fast",
    "Take a slow breath. You're in the right place",
  ],

  chat: {
    launcherLabel: "Ask for help",
    title: "Health assistant",
    disclaimer: "This is not medical advice and does not replace a doctor.",
    privacyNote: "Don't share personal details (full name, exact address, etc.) in the chat.",
    placeholder: "Type your question…",
    send: "Send",
    emergencyBanner: "If this sounds life-threatening, call 112 right now.",
    rateLimited: "The assistant is overloaded right now — try again in a minute.",
    genericError: "Something went wrong. Please try again.",
    intro:
      "Hi! I can help you find the nearest hospital or talk through what your symptoms might mean. If this is a life-threatening emergency, call 112 immediately.",
    close: "Close",
  },
} as const;

export type Dictionary = typeof en;
