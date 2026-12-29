"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ComponentType } from "react";
import type { HospitalRow } from "@/lib/links";
import type { Locale } from "@/lib/locales";
import { giveUpOnMap, mapPatience, retryMap, setMapFull, setMapPhase, useMapScreen } from "@/lib/mapScreen";
import type MapViewType from "./MapView";
import { Icon, Picture } from "./Signs";

const WIDE = "(min-width: 1024px)";

export interface MapText {
  title: string;
  loading: string;
  fallback: string;
  retry: string;
  details: string;
  all: string;
  showAll: string;
  zoomIn: string;
  zoomOut: string;
  full: string;
  fullOff: string;
  usualNote: string;
  list: string;
  showMap: string;
  more: string;
  less: string;
  close: string;
  staff: string;
}

/** Text and buttons first: the map code is fetched only when the page is quiet. */
function whenQuiet(go: () => void): () => void {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(go, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(go, 300);
  return () => clearTimeout(id);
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
  const wanted = isMap || (shown && wide);
  const { phase, attempt, full } = useMapScreen();
  const [View, setView] = useState<ComponentType<Parameters<typeof MapViewType>[0]> | null>(null);

  useEffect(() => {
    const patience = mapPatience(); // Asked on every page: only the first one counts from its opening.
    if (!wanted) return;
    setMapPhase(navigator.onLine ? "loading" : "failed");
    const timer = setTimeout(giveUpOnMap, patience);
    let gone = false;
    const cancel = whenQuiet(() => {
      import("./MapView").then((m) => !gone && setView(() => m.default), giveUpOnMap);
    });
    return () => {
      gone = true;
      clearTimeout(timer);
      cancel();
    };
  }, [wanted, attempt]);

  // A map that is already open stays open: its streets are still true.
  useEffect(() => {
    if (!wanted) return;
    if (phase === "loading") {
      window.addEventListener("offline", giveUpOnMap);
      return () => window.removeEventListener("offline", giveUpOnMap);
    }
    if (phase === "failed") {
      window.addEventListener("online", retryMap);
      return () => window.removeEventListener("online", retryMap);
    }
  }, [wanted, phase]);

  // The header is not ours, so the page is told through its root.
  useEffect(() => {
    if (!isMap || !full) return;
    document.documentElement.toggleAttribute("data-map-full", true);
    return () => document.documentElement.removeAttribute("data-map-full");
  }, [isMap, full]);
  useEffect(() => {
    if (isMap) return () => setMapFull(false);
  }, [isMap]);

  if (!shown) return null;

  return (
    <div className={isMap ? "map-slot map-first" : "map-slot side"}>
      <div className="map">
        {View && wanted && (
          <View
            key={`${lang}${attempt}`}
            lang={lang}
            rows={rows}
            focus={slug}
            isMap={isMap}
            text={text}
          />
        )}
        {phase !== "ready" && (
          <div className="map-cover" aria-live="polite">
            {phase === "loading" ? (
              <p className="text-muted">{text.loading}</p>
            ) : (
              <>
                <Picture name="signpost_mobile" width={320} height={267} className="h-auto max-h-[50%] w-auto" />
                <p>{text.fallback}</p>
                <button type="button" className="btn btn-line" onClick={retryMap}>
                  {text.retry}
                </button>
              </>
            )}
          </div>
        )}
        {phase === "ready" && !isMap && <MapNote text={text} />}
      </div>
    </div>
  );
}

/** What the times on the labels mean, and whose map it is. Never hidden. */
export function MapNote({ text }: { text: MapText }) {
  return (
    <div className="map-note">
      <span>
        <Icon name="wait" size={18} /> {text.usualNote}
      </span>
      <span>
        <a href="https://openmaptiles.org/" target="_blank" rel="noopener noreferrer">
          © OpenMapTiles
        </a>{" "}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
          © OpenStreetMap
        </a>
      </span>
    </div>
  );
}
