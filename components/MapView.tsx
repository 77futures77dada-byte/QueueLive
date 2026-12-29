"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import maplibregl, { type LngLatBoundsLike, type Map as GlMap } from "maplibre-gl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { liveText } from "@/lib/i18n/live";
import { routeHref, telHref, type HospitalRow } from "@/lib/links";
import { usePosition } from "@/lib/live";
import type { Locale } from "@/lib/locales";
import { giveUpOnMap, setMapPhase } from "@/lib/mapScreen";
import { mapStyle } from "@/lib/mapStyle";
import { currentWait, gaugeLevel } from "@/lib/status";
import type { MapText } from "./MapSlot";
import { Gauge, Icon } from "./Signs";
import { useStatus, WaitLine } from "./Wait";

const MOVE_MS = 350;
const DARK = "(prefers-color-scheme: dark)";
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Which way each label opens, so that four of them fit on a narrow phone. */
const OPENS: Record<HospitalRow["slug"], string> = {
  perh: "flag-up-right",
  lastehaigla: "flag-down-right",
  "laane-tallinna": "flag-up-right",
  "ida-tallinna": "flag-down-left",
};

function around(rows: HospitalRow[]): LngLatBoundsLike {
  const lng = rows.map((r) => r.lng);
  const lat = rows.map((r) => r.lat);
  return [Math.min(...lng), Math.min(...lat), Math.max(...lng), Math.max(...lat)];
}

function FlagText({ row, lang }: { row: HospitalRow; lang: Locale }) {
  const t = liveText[lang];
  const wait = currentWait(useStatus(row.dbId).status);
  return (
    <span className="flag">
      <b>{row.mapName}</b>
      <span>
        {wait && <Gauge level={gaugeLevel(wait)} width={33} />}
        {wait
          ? `${t.nowLabel} ${t.waits[wait]}`
          : row.published
            ? `${t.usually} ${row.usual}`
            : t.unpublished}
      </span>
    </span>
  );
}

export default function MapView({
  lang,
  rows,
  focus,
  isMap,
  text,
}: {
  lang: Locale;
  rows: HospitalRow[];
  focus: string | undefined;
  isMap: boolean;
  text: MapText;
}) {
  const router = useRouter();
  const t = liveText[lang];
  const { coords } = usePosition();
  const [picked, setPicked] = useState<string>();
  const target = rows.find((r) => r.slug === (isMap ? picked : focus));

  const box = useRef<HTMLDivElement>(null);
  const spots = useRef<Partial<Record<string, HTMLElement | null>>>({});
  const way = useRef<SVGLineElement>(null);
  const [map, setMap] = useState<GlMap | null>(null);
  /** True until the person moves the map: then nothing jumps back by itself. */
  const overview = useRef(true);
  const start = useRef({ rows, text });

  useEffect(() => {
    let gl: GlMap;
    try {
      gl = new maplibregl.Map({
        container: box.current!,
        style: mapStyle(window.matchMedia(DARK).matches),
        bounds: around(start.current.rows),
        fitBoundsOptions: { padding: 40 },
        minZoom: 9,
        maxZoom: 18,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        fadeDuration: calm() ? 0 : 200,
        locale: { "Map.Title": start.current.text.title },
      });
    } catch {
      setMapPhase("failed"); // No WebGL.
      return;
    }
    gl.touchZoomRotate.disableRotation();
    gl.keyboard.disableRotation();
    gl.once("styledata", () => setMap(gl));
    // Tiles that did not arrive leave a blank sheet, and that is not a map.
    gl.once("load", () => (gl.queryRenderedFeatures().length ? setMapPhase("ready") : giveUpOnMap()));
    // Without a listener every lost tile would be an error in the console.
    gl.on("error", () => {});
    gl.on("movestart", (e) => {
      if (e.originalEvent) overview.current = false;
    });
    const dark = window.matchMedia(DARK);
    const recolour = () => gl.setStyle(mapStyle(dark.matches));
    dark.addEventListener("change", recolour);
    return () => {
      dark.removeEventListener("change", recolour);
      gl.remove();
    };
  }, []);

  const showAll = useCallback(
    (animate: boolean) => {
      if (!map) return;
      const { clientWidth: w, clientHeight: h } = map.getContainer();
      const y = Math.min(84, h / 4);
      map.fitBounds(around(rows), {
        padding: { top: y, bottom: y, left: Math.min(120, w / 4), right: Math.min(72, w / 5) },
        maxZoom: 14,
        duration: MOVE_MS,
        animate: animate && !calm(),
      });
      overview.current = true;
    },
    [map, rows]
  );

  // The labels are ordinary HTML over the picture, placed again on every frame of a move.
  useLayoutEffect(() => {
    if (!map) return;
    const place = () => {
      for (const row of rows) {
        const spot = spots.current[row.slug];
        const p = map.project([row.lng, row.lat]);
        if (spot) spot.style.transform = `translate(${p.x}px, ${p.y}px)`;
      }
      if (coords) {
        const from = map.project([coords.lng, coords.lat]);
        if (spots.current.me) spots.current.me.style.transform = `translate(${from.x}px, ${from.y}px)`;
        if (target && way.current) {
          const to = map.project([target.lng, target.lat]);
          for (const [key, value] of Object.entries({ x1: from.x, y1: from.y, x2: to.x, y2: to.y }))
            way.current.setAttribute(key, String(value));
        }
      }
    };
    place();
    map.on("move", place);
    map.on("resize", place);
    return () => {
      map.off("move", place);
      map.off("resize", place);
    };
  }, [map, rows, coords, target]);

  useEffect(() => {
    if (!map) return;
    showAll(false);
    const refit = () => overview.current && showAll(false);
    map.on("resize", refit);
    return () => {
      map.off("resize", refit);
    };
  }, [map, showAll]);

  // Beside other text the wheel must keep scrolling the page.
  useEffect(() => {
    if (isMap) map?.scrollZoom.enable();
    else map?.scrollZoom.disable();
  }, [map, isMap]);

  useEffect(() => {
    if (map && target)
      map.easeTo({ center: [target.lng, target.lat], duration: MOVE_MS, animate: !calm() });
  }, [map, target]);

  function pick(slug: string) {
    if (isMap) setPicked(slug);
    else router.push(`/${lang}/hospital/${slug}`);
  }
  function zoom(step: 1 | -1) {
    overview.current = false;
    map?.zoomTo(map.getZoom() + step, { duration: MOVE_MS, animate: !calm() });
  }

  return (
    <>
      <div ref={box} className="h-full w-full" />
      {map &&
        createPortal(
          <>
            {coords && target && (
              <svg className="way" aria-hidden>
                <line ref={way} />
              </svg>
            )}
            {coords && (
              <span className="spot" ref={(el) => void (spots.current.me = el)}>
                <span className="me" />
              </span>
            )}
            {rows.map((row) => (
              <button
                key={row.slug}
                type="button"
                ref={(el) => void (spots.current[row.slug] = el)}
                className={`spot place-spot ${OPENS[row.slug]}${row === target ? " flag-on" : ""}`}
                aria-pressed={row === target}
                onClick={() => pick(row.slug)}
              >
                <FlagText row={row} lang={lang} />
              </button>
            ))}
          </>,
          map.getCanvasContainer()
        )}
      {map && (
        <div className="tools">
          <button type="button" onClick={() => showAll(true)} aria-label={text.showAll}>
            {text.all}
          </button>
          <button type="button" onClick={() => zoom(1)} aria-label={text.zoomIn}>
            <Icon name="plus" />
          </button>
          <button type="button" onClick={() => zoom(-1)} aria-label={text.zoomOut}>
            <Icon name="minus" />
          </button>
        </div>
      )}
      {isMap && target && (
        <div className="map-card panel" aria-live="polite">
          <Link href={`/${lang}/hospital/${target.slug}`} className="place">
            <strong>{target.name}</strong>
            <span className="mt-1 block">
              <WaitLine lang={lang} dbId={target.dbId} usual={target.usual} published={target.published} />
            </span>
            <span className="block text-base">{t.order}</span>
            <span className="link">{text.details}</span>
          </Link>
          <div className="pair mt-3">
            <a href={routeHref(target)} target="_blank" rel="noopener noreferrer" className="btn">
              <Icon name="route" />
              {t.route}
            </a>
            <a href={telHref(target.phone)} className="btn btn-line">
              <Icon name="call" />
              {target.phone}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
