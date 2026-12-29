"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import maplibregl, { type LngLatBoundsLike, type Map as GlMap, type MapMouseEvent } from "maplibre-gl";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ago, liveText } from "@/lib/i18n/live";
import { shortHours } from "@/lib/i18n/short";
import type { HospitalRow } from "@/lib/links";
import { usePosition } from "@/lib/live";
import type { Locale } from "@/lib/locales";
import { giveUpOnMap, setMapFull, setMapPhase, useMapScreen } from "@/lib/mapScreen";
import { mapStyle } from "@/lib/mapStyle";
import { closeHospital, selectHospital, useSelectedHospitalId } from "@/lib/selected";
import { fitAll, spread, type Shift } from "@/lib/spread";
import { currentWait, gaugeLevel } from "@/lib/status";
import type { MapText } from "./MapSlot";
import { Gauge, Icon } from "./Signs";
import { useStatus } from "./Wait";

const MOVE_MS = 350;
/** Between a label and the edge of the free part of the map. */
const EDGE = 12;
/** Four buttons of 48 px with the gaps between them. */
const TOOLS_HEIGHT = 204;
const DARK = "(prefers-color-scheme: dark)";
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  const tools = [...document.querySelectorAll(".tools button")].map((b) => b.getBoundingClientRect().left);
  return {
    top: top - all.top,
    bottom: all.bottom - bottom,
    right: all.right - Math.min(all.right, ...tools),
    height: bottom - top,
    width: all.width,
  };
}

/** The short time, and the full name on the open one only: four names would cover the city. */
function Pin({
  row,
  lang,
  open,
  isMap,
  hold,
  onPick,
  onReach,
}: {
  row: HospitalRow;
  lang: Locale;
  open: boolean;
  isMap: boolean;
  hold: (el: HTMLElement | null) => void;
  onPick: () => void;
  onReach: () => void;
}) {
  const t = liveText[lang];
  const { status, now } = useStatus(row.dbId);
  const wait = currentWait(status);
  const at = status?.staff?.at ?? status?.visitors?.lastAt;
  const age = wait && at ? ago(at, now, lang) : null;
  const short = wait ? shortHours(t.waits[wait], lang) : row.published ? shortHours(row.usual, lang) : "—";
  const words = wait
    ? t.visitorsWait(t.waits[wait])
    : row.published
      ? `${t.usually} ${row.usual}`
      : row.usual;
  // Starts with what is seen, so that the label can also be said aloud to press it.
  const seen = [row.name, short !== "—" && short, age].filter(Boolean).join(", ");
  return (
    <button
      type="button"
      ref={hold}
      className="spot place-spot"
      aria-label={`${seen}: ${words}`}
      aria-pressed={isMap ? open : undefined}
      aria-current={!isMap && open ? "true" : undefined}
      onClick={onPick}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && onReach()}
    >
      <svg className="leg" aria-hidden>
        <line />
      </svg>
      <span className="pin">
        {open && <b>{row.mapName}</b>}
        <span>
          {wait ? <Gauge level={gaugeLevel(wait)} width={28} /> : <Icon name="wait" size={20} />}
          {short}
        </span>
        {age && <small>{age}</small>}
      </span>
    </button>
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
  const slug = target?.slug;
  const { phase, full } = useMapScreen();

  const box = useRef<HTMLDivElement>(null);
  const spots = useRef<Partial<Record<string, HTMLElement | null>>>({});
  const way = useRef<SVGLineElement>(null);
  const [map, setMap] = useState<GlMap | null>(null);
  /** True until the person moves the map: then nothing jumps back by itself. */
  const overview = useRef(true);
  const start = useRef({ rows, text });
  /** Where one column of buttons does not fit, a second one would cover the labels. */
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

  const shifts = useRef<Shift[]>([]);
  const fitted = useRef(false);
  const sizes = useCallback(
    () =>
      rows.map((row) => {
        const label = spots.current[row.slug]?.querySelector<HTMLElement>(".pin");
        return { w: label?.offsetWidth ?? 0, h: label?.offsetHeight ?? 0 };
      }),
    [rows]
  );

  const placeLabels = useCallback(() => {
    rows.forEach((row, i) => {
      const spot = spots.current[row.slug];
      const shift = shifts.current[i];
      if (!spot || !shift) return;
      const line = spot.querySelector("line")!;
      line.setAttribute("x2", String(shift.dx));
      line.setAttribute("y2", String(shift.dy));
      spot.style.setProperty("--dx", `${shift.dx}px`);
      spot.style.setProperty("--dy", `${shift.dy}px`);
    });
  }, [rows]);

  const showAll = useCallback(
    (animate: boolean) => {
      if (!map) return;
      const { clientWidth, clientHeight } = map.getContainer();
      const room = freeRoom(map);
      const view = fitAll(
        rows.map((row) => maplibregl.MercatorCoordinate.fromLngLat(row)),
        sizes(),
        { width: room.width - room.right - 2 * EDGE, height: room.height - 2 * EDGE }
      );
      if (!view) return; // Under an open panel there is nothing to look at.
      fitted.current = true;
      shifts.current = view.shifts;
      // The middle of the labels goes to the middle of the free part.
      const x = view.x + (clientWidth - (room.width - room.right)) / 2;
      const y = view.y + clientHeight / 2 - (room.top + room.height / 2);
      map.easeTo({
        center: new maplibregl.MercatorCoordinate(x / view.world, y / view.world).toLngLat(),
        zoom: view.zoom,
        duration: MOVE_MS,
        animate: animate && !calm(),
      });
      overview.current = true;
      placeLabels();
    },
    [map, rows, sizes, placeLabels]
  );

  /** Only as far as needed to see the label, and never closer or farther. */
  const reveal = useCallback(
    (slug: string) => {
      const spot = spots.current[slug];
      if (!map || !spot) return;
      const all = map.getContainer().getBoundingClientRect();
      const room = freeRoom(map);
      const boxes = [spot, spot.querySelector(".pin")!].map((el) => el.getBoundingClientRect());
      const past = (low: number, high: number, min: number, max: number) =>
        high - low > max - min || low < min ? low - min : Math.max(0, high - max);
      const x = past(
        Math.min(...boxes.map((b) => b.left)),
        Math.max(...boxes.map((b) => b.right)),
        all.left + EDGE,
        all.right - room.right - EDGE
      );
      const y = past(
        Math.min(...boxes.map((b) => b.top)),
        Math.max(...boxes.map((b) => b.bottom)),
        all.top + room.top + EDGE,
        all.bottom - room.bottom - EDGE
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

  // The labels move apart, the dots stay where the hospitals are. Not during a pinch:
  // labels that change places under the fingers are hard to follow.
  const arrange = useCallback(() => {
    if (!map) return;
    const labels = sizes();
    // The first view has already found their places.
    if (!overview.current || slug || !fitted.current)
      shifts.current = spread(
        rows.map((row, i) => {
          const { x, y } = map.project(row);
          return { x, y, ...labels[i] };
        }),
        shifts.current
      );
    placeLabels();
  }, [map, rows, sizes, slug, placeLabels]);

  useLayoutEffect(() => {
    if (!map) return;
    arrange();
    const watch = new ResizeObserver(arrange);
    for (const el of map.getCanvasContainer().querySelectorAll(".pin")) watch.observe(el);
    map.on("zoomend", arrange);
    return () => {
      watch.disconnect();
      map.off("zoomend", arrange);
    };
  }, [map, arrange, slug]);

  // The free part changes with the panel, the window and the size of the text.
  useEffect(() => {
    if (!map) return;
    const fit = () => {
      const { height } = freeRoom(map);
      map.getContainer().parentElement?.style.setProperty("--room", `${height}px`);
      setRoomy(height >= TOOLS_HEIGHT);
      // An open hospital must not change how close the map is.
      if (overview.current && !(slug && fitted.current)) showAll(false);
    };
    fit();
    const watch = new ResizeObserver(fit);
    // The labels too: "20 min ago" makes one taller.
    for (const el of document.querySelectorAll(".picks, .map-note, .sheet, .pin")) watch.observe(el);
    map.on("resize", fit);
    return () => {
      watch.disconnect();
      map.off("resize", fit);
    };
  }, [map, showAll, isMap, phase, slug]);

  // Beside other text the wheel must keep scrolling the page.
  useEffect(() => {
    if (isMap) map?.scrollZoom.enable();
    else map?.scrollZoom.disable();
  }, [map, isMap]);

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
              <Pin
                key={row.slug}
                row={row}
                lang={lang}
                open={row === target}
                isMap={isMap}
                hold={(el) => void (spots.current[row.slug] = el)}
                onPick={() => pick(row.slug)}
                onReach={() => reveal(row.slug)}
              />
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
