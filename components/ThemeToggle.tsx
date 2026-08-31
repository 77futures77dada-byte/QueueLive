"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n/LocaleContext";

type Mode = "system" | "light" | "dark";
const ORDER: Mode[] = ["system", "light", "dark"];

/** Header control next to the language switcher. Cycles system → light →
 * dark. "system" clears the stored choice and lets prefers-color-scheme
 * drive the palette (see globals.css + the inline init in layout.tsx);
 * "light"/"dark" persist to localStorage and stamp data-theme on <html>.
 * Sits in normal flex flow, never absolutely positioned. */
export function ThemeToggle() {
  const { t } = useLocale();
  const [mode, setMode] = useState<Mode>("system");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("theme");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (stored === "light" || stored === "dark") setMode(stored);
    } catch {
      /* private mode / storage disabled — stay on "system" */
    }
  }, []);

  function apply(next: Mode) {
    setMode(next);
    try {
      if (next === "system") {
        localStorage.removeItem("theme");
        document.documentElement.removeAttribute("data-theme");
      } else {
        localStorage.setItem("theme", next);
        document.documentElement.setAttribute("data-theme", next);
      }
    } catch {
      /* no-op */
    }
  }

  const next = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];

  return (
    <button
      type="button"
      onClick={() => apply(next)}
      aria-label={t.theme.label(t.theme[mode], t.theme[next])}
      title={t.theme[mode]}
      className="flex min-h-11 min-w-9 items-center justify-center rounded-full bg-paper/80 text-muted shadow-sm backdrop-blur transition-colors duration-200 hover:text-primary sm:min-w-11"
    >
      <Icon mode={mode} />
    </button>
  );
}

function Icon({ mode }: { mode: Mode }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-[1.15rem] w-[1.15rem]",
    "aria-hidden": true,
  };

  if (mode === "light") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  }
  if (mode === "dark") {
    return (
      <svg {...common}>
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    );
  }
  // system
  return (
    <svg {...common}>
      <rect x="3" y="4" width="18" height="13" rx="1.5" />
      <path d="M9 21h6M12 17v4" />
    </svg>
  );
}
