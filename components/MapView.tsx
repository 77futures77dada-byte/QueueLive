"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import maplibregl, { type LngLatBoundsLike, type Map as GlMap, type MapMouseEvent } from "maplibre-gl";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { liveText } from "@/lib/i18n/live";
import type { HospitalRow } from "@/lib/links";
import { usePosition } from "@/lib/live";
import type { Locale } from "@/lib/locales";
import { giveUpOnMap, setMapFull, setMapPhase, useMapScreen } from "@/lib/mapScreen";
import { mapStyle } from "@/lib/mapStyle";
import { closeHospital, selectHospital, useSelectedHospitalId } from "@/lib/selected";
import { currentWait, gaugeLevel } from "@/lib/status";
import type { MapText } from "./MapSlot";
import { Gauge, Icon } from "./Signs";
import { useStatus } from "./Wait";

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

/** The part of the map that nothing lies on: the panel and the row of hospitals cover the rest. */
function freeRoom(map: GlMap) {
  const all = map.getContainer().getBoundingClientRect();
  let { top, bottom } = all;
  const beside = (el: Element) => {
    const r = el.getBoundingClientRect();
    return !r.height || r.left >= all.right - 1 || r.right <= all.left + 1 ? null : r;
  };
  for (const el of document.querySelectorAll(".picks")) top = Math.max(top, beside(el)?.bottom ?? top);
  for (const el of document.querySelectorAll(".map-note")) bottom = Math.min(bottom, beside(el)?.top ?? bottom);
  return { top: top - all.top, bottom: all.bottom - bottom, height: bottom - top, width: all.width };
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
  const { coords } = usePosition();
  const selectedHospitalId = useSelectedHospitalId();
  const target = rows.find((r) => r.slug === (isMap ? selectedHospitalId : focus));
  const { phase, full } = useMapScreen();

  const box = useRef<HTMLDivElement>(null);
  const spots = useRef<Partial<Record<string, HTMLElement | null>>>({});
  const way = useRef<SVGLineElement>(null);
  const [map, setMap] = useState<GlMap | null>(null);
  /** True until the person moves the map: then nothing jumps back by itself. */
  const overview = useRef(true);
  const start = useRef({ rows, text });
  /** On a small phone with an open hospital the zoom buttons would cover the labels. */
  const [roomy, setRoomy] = useState(true);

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
      const room = freeRoom(map);
      if (room.height < 60) return; // Under an open panel there is nothing to look at.
      const y = Math.min(76, room.height / 3);
      map.fitBounds(around(rows), {
        padding: {
          top: room.top + y,
          bottom: room.bottom + y,
          left: Math.min(100, room.width / 4),
          right: Math.min(100, room.width / 4),
        },
        maxZoom: 14,
        duration: MOVE_MS,
        animate: animate && !calm(),
      });
      overview.current = true;
    },
    [map, rows]
  );

  /** Only as far as needed to see the label, and never closer or farther. */
  const reveal = useCallback(
    (slug: string) => {
      const spot = spots.current[slug];
      if (!map || !spot) return;
      const all = map.getContainer().getBoundingClientRect();
      const room = freeRoom(map);
      const boxes = [spot, ...spot.children].map((el) => el.getBoundingClientRect());
      const edge = 16;
      const past = (low: number, high: number, min: number, max: number) =>
        high - low > max - min || low < min ? low - min : Math.max(0, high - max);
      const x = past(
        Math.min(...boxes.map((b) => b.left)),
        Math.max(...boxes.map((b) => b.right)),
        all.left + edge,
        Math.min(
          all.right,
          ...[...document.querySelectorAll(".tools button")].map((b) => b.getBoundingClientRect().left)
        ) - edge
      );
      const y = past(
        Math.min(...boxes.map((b) => b.top)),
        Math.max(...boxes.map((b) => b.bottom)),
        all.top + room.top + edge,
        all.bottom - room.bottom - edge
      );
      if (!x && !y) return;
      overview.current = false;
      map.panBy([x, y], { duration: MOVE_MS, animate: !calm() });
    },
    [map]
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

  // The free part changes with the panel, the window and the size of the text.
  useEffect(() => {
    if (!map) return;
    const fit = () => {
      const { height } = freeRoom(map);
      map.getContainer().parentElement?.style.setProperty("--room", `${height}px`);
      setRoomy(height >= 112);
      if (overview.current) showAll(false);
    };
    fit();
    const watch = new ResizeObserver(fit);
    for (const el of document.querySelectorAll(".picks, .map-note, .sheet")) watch.observe(el);
    map.on("resize", fit);
    return () => {
      watch.disconnect();
      map.off("resize", fit);
    };
  }, [map, showAll, isMap, phase]);

  // Beside other text the wheel must keep scrolling the page.
  useEffect(() => {
    if (isMap) map?.scrollZoom.enable();
    else map?.scrollZoom.disable();
  }, [map, isMap]);

  const slug = target?.slug;
  useEffect(() => {
    if (slug) reveal(slug);
  }, [slug, reveal]);

  useEffect(() => {
    if (!map || !isMap) return;
    const onEmpty = (e: MapMouseEvent) => {
      if (!(e.originalEvent.target as Element).closest(".spot")) closeHospital();
    };
    map.on("click", onEmpty);
    return () => {
      map.off("click", onEmpty);
    };
  }, [map, isMap]);

  function pick(slug: string) {
    if (isMap) selectHospital(slug);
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
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal(row.slug)}
              >
                <FlagText row={row} lang={lang} />
              </button>
            ))}
          </>,
          map.getCanvasContainer()
        )}
      {map && (
        <div className="tools">
          {isMap && (
            <button
              type="button"
              aria-label={full ? text.fullOff : text.full}
              onClick={() => setMapFull(!full)}
            >
              <Icon name={full ? "unfull" : "full"} />
            </button>
          )}
          <button type="button" onClick={() => showAll(true)} aria-label={text.showAll}>
            {text.all}
          </button>
          {roomy && (
            <>
              <button type="button" onClick={() => zoom(1)} aria-label={text.zoomIn}>
                <Icon name="plus" />
              </button>
              <button type="button" onClick={() => zoom(-1)} aria-label={text.zoomOut}>
                <Icon name="minus" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
