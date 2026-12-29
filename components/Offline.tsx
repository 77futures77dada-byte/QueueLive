"use client";

import { useEffect } from "react";
import type { Locale } from "@/lib/locales";

/** Saves this language's pages for later, once the current one has fully loaded. */
export default function Offline({ lang }: { lang: Locale }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const save = async () => {
      try {
        await navigator.serviceWorker.register("/sw.js");
        const { active } = await navigator.serviceWorker.ready;
        active?.postMessage({ lang });
      } catch {
        // No storage or a private window: the site works online as usual.
      }
    };
    if (document.readyState === "complete") void save();
    else {
      window.addEventListener("load", save, { once: true });
      return () => window.removeEventListener("load", save);
    }
  }, [lang]);
  return null;
}
