"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { HospitalRow } from "@/lib/links";
import type { Locale } from "@/lib/locales";
import { Picture } from "./Signs";

const MapView = dynamic(() => import("./MapView"), { ssr: false });

const WIDE = "(min-width: 1024px)";
const listen = (type: "online" | "offline", l: () => void) => {
  window.addEventListener(type, l);
  return () => window.removeEventListener(type, l);
};

export interface MapText {
  loading: string;
  fallback: string;
  details: string;
}

/**
 * The map lives in the layout, not in a page, so it survives the step from the
 * list to a hospital and can travel there. On a phone it is only on /map.
 */
export default function MapSlot({
  lang,
  rows,
  text,
}: {
  lang: Locale;
  rows: HospitalRow[];
  text: MapText;
}) {
  const [, , section, slug] = usePathname().split("/");
  const isMap = section === "map";
  const shown = isMap || !section || section === "hospital";

  const wide = useSyncExternalStore(
    (l) => {
      const query = window.matchMedia(WIDE);
      query.addEventListener("change", l);
      return () => query.removeEventListener("change", l);
    },
    () => window.matchMedia(WIDE).matches,
    () => false
  );
  const online = useSyncExternalStore(
    (l) => {
      const off = [listen("online", l), listen("offline", l)];
      return () => off.forEach((f) => f());
    },
    () => navigator.onLine,
    () => true
  );

  // Text and buttons first: the map code is fetched only when the page is quiet.
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    const go = () => setQuiet(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(go, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(go, 300);
    return () => clearTimeout(id);
  }, []);

  if (!shown) return null;
  const mount = quiet && online && (isMap || wide);

  return (
    <div className={isMap ? "map-slot map-first" : "map-slot side"}>
      <div className="map">
        {mount ? (
          <MapView key={lang} lang={lang} rows={rows} focus={slug} isMap={isMap} details={text.details} />
        ) : online ? (
          <p className="grid h-full place-items-center p-6 text-center text-muted">{text.loading}</p>
        ) : (
          <div className="grid h-full content-center justify-items-center gap-4 p-6 text-center">
            <Picture name="signpost_mobile" width={320} height={267} className="h-auto max-h-[50%] w-auto" />
            <p>{text.fallback}</p>
          </div>
        )}
      </div>
    </div>
  );
}
