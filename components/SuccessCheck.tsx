"use client";

import { motion } from "framer-motion";

/** A small checkmark that draws itself in when it appears — the restrained
 * "got it" confirmation after a report or note is filed. Deliberately not
 * celebratory: a single stroke, ~0.4s, no color flood or confetti. */
export function SuccessCheck({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial="hidden"
      animate="visible"
      aria-hidden
    >
      <motion.circle
        cx="12"
        cy="12"
        r="10"
        strokeWidth="2"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          visible: { pathLength: 1, opacity: 0.3, transition: { duration: 0.4, ease: "easeOut" } },
        }}
      />
      <motion.path
        d="M7 12.5 10.5 16 17 8.5"
        variants={{
          hidden: { pathLength: 0 },
          visible: { pathLength: 1, transition: { duration: 0.3, delay: 0.15, ease: "easeOut" } },
        }}
      />
    </motion.svg>
  );
}
