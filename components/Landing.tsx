"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { LocaleFade } from "@/components/LocaleFade";
import { HealthReminders } from "@/components/HealthReminders";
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
        <div className="shrink-0">
          <LanguageSwitcher />
        </div>
      </header>

      {/* One left-aligned column, anchored near the top — the "section
          header" reading of Apple Health, not a centered marketing hero.
          No decorative layer: the live status list below is the visual. */}
      <div className="relative flex-1 overflow-y-auto">
        <div className="flex min-h-full w-full max-w-xl flex-col gap-6 px-5 pt-8 pb-8 sm:pt-14 sm:pl-10 lg:pl-16">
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
      </div>
    </div>
  );
}
