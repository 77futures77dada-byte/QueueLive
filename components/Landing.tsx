"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LocaleFade } from "@/components/LocaleFade";
import { HealthReminders } from "@/components/HealthReminders";
import { HospitalScene } from "@/components/HospitalScene";
import { LandingStatusPreview } from "@/components/LandingStatusPreview";

interface Props {
  onEnter: () => void;
}

export function Landing({ onEnter }: Props) {
  const { t } = useLocale();
  const [todayCount, setTodayCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadTodayCount() {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const { count } = await supabase
        .from("queue_reports")
        .select("*", { count: "exact", head: true })
        .gte("created_at", startOfDay.toISOString());

      if (!cancelled) setTodayCount(count ?? 0);
    }

    loadTodayCount();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex flex-1 flex-col bg-surface">
      <header className="flex items-center justify-between gap-3 px-5 py-3 sm:px-6">
        <span className="min-w-0 truncate text-sm font-semibold text-ink">
          {t.appTitle}
        </span>

        {/* Red cross: a plain, unrotated "+" of two axis-aligned rects (no
            CSS rotate — that's what made earlier attempts look crooked),
            sitting in normal flex flow next to the language switcher rather
            than absolutely positioned. A plain flex sibling with a fixed
            gap can't overlap the switcher or drift at any viewport. */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-7 w-7 text-red-600 sm:h-9 sm:w-9"
          >
            <rect x="9" y="2" width="6" height="20" fill="currentColor" />
            <rect x="2" y="9" width="20" height="6" fill="currentColor" />
          </svg>
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
      </header>

      {/* One left-aligned column, anchored near the top — the "section
          header" reading of Apple Health, not a centered marketing hero.
          No decorative layer: the live status list below is the visual. */}
      <div className="relative flex-1 overflow-y-auto">
       <div className="flex min-h-full w-full">
        <div className="flex min-h-full w-full max-w-xl shrink-0 flex-col gap-6 px-5 pt-8 pb-8 sm:pt-14 sm:pl-10 lg:pl-16">
          <div className="flex items-center gap-2 text-xs font-medium text-muted">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-low opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-status-low" />
            </span>
            <span>{t.landing.live}</span>
            <span aria-hidden>·</span>
            <span>{t.landing.cityLabel}</span>
          </div>

          <LocaleFade>
            <h1 className="text-4xl font-bold tracking-tight text-ink">
              {t.landing.headline}
            </h1>
            <p className="mt-2 text-sm text-muted">{t.landing.trustNote}</p>
          </LocaleFade>

          {/* The value itself, before any click — a live snapshot of every
              location, the same data and aggregation the map uses. This is
              the hero of the page. */}
          <LandingStatusPreview />

          <button
            type="button"
            onClick={onEnter}
            className="w-full rounded-xl bg-primary px-6 py-3.5 text-base font-medium text-paper transition-colors duration-200 hover:bg-primary/90"
          >
            {t.landing.cta}
          </button>

          <div className="mt-auto flex flex-col gap-1 pt-4 text-xs text-muted sm:flex-row sm:items-center sm:gap-2">
            {todayCount !== null && todayCount > 0 && (
              <span>{t.landing.todayCount(todayCount)}</span>
            )}
            {todayCount !== null && todayCount > 0 && (
              <span aria-hidden className="hidden sm:inline">
                ·
              </span>
            )}
            <HealthReminders />
          </div>
        </div>

        {/* Fills the empty right half on desktop. Hidden below lg — no
            room there without crowding the content column (same rule the
            old decorative layer followed). */}
        <div className="hidden min-w-0 flex-1 items-center justify-center p-10 lg:flex">
          <HospitalScene className="w-full max-w-2xl" />
        </div>
       </div>
      </div>
    </div>
  );
}
