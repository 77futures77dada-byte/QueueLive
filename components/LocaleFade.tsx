"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "@/lib/i18n/LocaleContext";

/** Cross-fades its contents when the interface language changes, so a
 * switch reads as a soft dissolve rather than an abrupt text swap. Keep
 * interactive controls (the language switcher itself, inputs) outside of
 * this — the `key` change remounts everything inside. */
export function LocaleFade({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { locale } = useLocale();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={locale}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
