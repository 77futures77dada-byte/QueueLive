"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "@/lib/i18n/LocaleContext";

const ROTATE_MS = 5500;

/** A quiet, slowly-rotating one-liner — a small human touch under the map
 * legend and on the landing. Phrases live in lib/i18n (`t.reminders`) so
 * they translate with everything else. Nothing urgent ever goes here. */
export function HealthReminders({ className = "" }: { className?: string }) {
  const { t, locale } = useLocale();
  const phrases = t.reminders;
  // Deterministic start (0) so server and client first render agree — the
  // rotation cycles through every phrase anyway.
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setIndex((n) => (n + 1) % phrases.length),
      ROTATE_MS
    );
    return () => clearInterval(id);
  }, [phrases.length]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <AnimatePresence mode="wait">
        <motion.p
          key={`${locale}-${index}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="text-xs text-muted"
        >
          {phrases[index]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
