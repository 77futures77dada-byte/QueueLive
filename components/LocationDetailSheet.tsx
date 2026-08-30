"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LocationDetailContent } from "@/components/LocationDetailContent";
import { useLocale } from "@/lib/i18n/LocaleContext";
import type { AggregatedStatus } from "@/lib/aggregateStatus";
import type { DepartmentWithStatus } from "@/components/DepartmentReportList";
import type { Location, LocationNote } from "@/types/database";

interface Props {
  location: Location | undefined;
  status: AggregatedStatus | undefined;
  departments: DepartmentWithStatus[];
  notes: LocationNote[];
  onClose: () => void;
}

/** The location detail view for every viewport — the sole surface now
 * (Leaflet's anchored popup can't hold this much content, a full status
 * block plus per-department reporting plus a note composer, without
 * clipping). Below md it's a full-width sheet sliding up from the bottom
 * edge over a scrim (Google Maps / Waze pattern); on md+ it's a compact
 * card docked bottom-right of the map with no scrim, so the map stays
 * usable alongside it. Either way the body scrolls internally.
 *
 * Entrance/exit is a framer-motion spring rather than a linear CSS slide —
 * it settles the way a sheet being flicked up with a thumb would, and the
 * exit animation is why AnimatePresence keeps rendering the panel for a
 * beat after `location` clears.
 *
 * Rendered via a portal into document.body rather than in place: this
 * component lives inside MapView, which lives inside <main
 * className="relative z-0 ...">, a stacking context deliberately set up
 * to contain Leaflet's internal panes/controls (z-index up to 1000). That
 * containment would also trap a fixed-position child of MapView — its
 * viewport position would be correct but Leaflet's own layers would still
 * paint over it, the same bug class that once hid the chat launcher.
 * Portaling to body sidesteps the trap entirely instead of relying on a
 * z-index high enough to out-rank Leaflet from inside its own context. */
export function LocationDetailSheet({ location, status, departments, notes, onClose }: Props) {
  const { t } = useLocale();
  const [mounted, setMounted] = useState(false);

  // document.body doesn't exist during SSR, so the portal can only target
  // it after the first client render — this one-time sync-on-mount is the
  // standard exception to "don't setState in an effect".
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // Esc closes it — the only always-present dismissal on desktop, where
  // there's no scrim to click.
  useEffect(() => {
    if (!location) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [location, onClose]);

  if (!mounted) return null;

  const open = Boolean(location && status);

  return createPortal(
    <AnimatePresence>
      {open && location && status && (
        // pointer-events-none on the wrapper so the map stays usable around
        // the panel on desktop (no scrim there); the scrim and panel
        // re-enable pointer events for themselves.
        <div className="pointer-events-none fixed inset-0 z-40">
          <motion.button
            type="button"
            aria-label={t.location.close}
            onClick={onClose}
            className="pointer-events-auto absolute inset-0 bg-black/30 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
          <motion.div
            className="pointer-events-auto absolute inset-x-0 bottom-0 flex max-h-[80vh] flex-col rounded-t-2xl bg-paper shadow-2xl md:inset-x-auto md:right-4 md:bottom-4 md:max-h-[min(40rem,calc(100vh-6rem))] md:w-[22rem] md:rounded-2xl md:border md:border-black/10"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 34, stiffness: 340, mass: 0.9 }}
          >
            <div className="flex shrink-0 items-center justify-center pt-2 md:hidden">
              <span aria-hidden className="h-1 w-10 rounded-full bg-black/10" />
            </div>
            <div className="flex shrink-0 items-center justify-end px-2">
              <button
                type="button"
                onClick={onClose}
                aria-label={t.location.close}
                className="flex min-h-11 min-w-11 items-center justify-center text-muted hover:text-ink"
              >
                ✕
              </button>
            </div>
            <div className="overflow-y-auto px-4 pb-6">
              <LocationDetailContent
                location={location}
                status={status}
                departments={departments}
                notes={notes}
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
