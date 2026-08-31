"use client";

import L from "leaflet";
import { Marker } from "react-leaflet";
import { estimateMinutes } from "@/lib/estimateMinutes";
import type { AggregatedStatus } from "@/lib/aggregateStatus";
import type { Location } from "@/types/database";

// A classic red teardrop pin. Two things ride on the head: the minute
// estimate as a number inside it, and a ring around it that carries the
// status twice over — its colour is the load level (green / amber / red /
// grey), and how much of the circle it fills is the wait length (a third
// of the ring ≈ a short wait, a full ring ≈ an hour+). Redundant on
// purpose: colour for a glance, arc length for a compare-at-a-distance.
const PIN_FILL = "#dd3b3b";

// var() has to go through `style` (not a presentation attribute) to
// resolve against :root — so the theme-aware colours live there.
const RING_STYLE: Record<"low" | "medium" | "high", string> = {
  low: "stroke:var(--status-low)",
  medium: "stroke:var(--status-medium)",
  high: "stroke:var(--status-high)",
};

const RING_R = 17.5;
const RING_C = 2 * Math.PI * RING_R;
// A full circle drawn as two arcs, starting at 12 o'clock and going
// clockwise — so a stroke-dasharray fills like a clock/progress ring.
const RING_PATH = `M20 ${20 - RING_R} A${RING_R} ${RING_R} 0 0 1 20 ${20 + RING_R} A${RING_R} ${RING_R} 0 0 1 20 ${20 - RING_R}`;

// Classic pin outline: round head (r15, centred at 20,20) tapering to a
// point at the bottom.
const PIN_PATH =
  "M20 49 C12 36 5 29 5 20 A15 15 0 1 1 35 20 C35 29 28 36 20 49 Z";

function pinHtml(inner: string, popIn: string, pulse: boolean) {
  return `
    <div style="position:relative;width:40px;height:52px;${popIn}">
      ${
        pulse
          ? '<div class="marker-pin-high" style="position:absolute;top:3px;left:3px;width:34px;height:34px;"></div>'
          : ""
      }
      <svg width="40" height="52" viewBox="0 0 40 52" xmlns="http://www.w3.org/2000/svg" style="position:relative;display:block">
        ${inner}
      </svg>
    </div>
  `;
}

function buildIcon(status: AggregatedStatus, appearDelayMs: number | null) {
  const minutes = estimateMinutes(status.status);

  // Only set on a marker's very first render — a quiet scale+fade pop-in,
  // staggered per marker. `both` holds the pre-animation state during the
  // delay so later markers don't flash at full size before their turn.
  const popIn =
    appearDelayMs === null
      ? ""
      : `animation: marker-pop-in 0.3s ease-out ${appearDelayMs}ms both;`;

  let inner: string;

  if (minutes === null) {
    // No estimate: the pin stays but goes grey and quiet — an empty ring,
    // a dash where the number would be.
    inner = `
      <path d="${PIN_PATH}" style="fill:var(--muted)" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
      <path d="${RING_PATH}" fill="none" style="stroke:var(--muted)" stroke-opacity="0.4" stroke-width="3"/>
      <rect x="15.5" y="18.9" width="9" height="2.2" rx="1.1" fill="#fff" fill-opacity="0.85"/>
    `;
  } else {
    const level = status.status as "low" | "medium" | "high";
    const frac = Math.min(1, Math.max(0.14, minutes / 60));
    const dash = `${(frac * RING_C).toFixed(1)} ${RING_C.toFixed(1)}`;
    inner = `
      <path d="${PIN_PATH}" fill="${PIN_FILL}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
      <path d="${RING_PATH}" fill="none" style="${RING_STYLE[level]}" stroke-opacity="0.26" stroke-width="3"/>
      <path d="${RING_PATH}" fill="none" style="${RING_STYLE[level]}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${dash}"/>
      <text x="20" y="20.5" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="700" fill="#fff">${minutes}</text>
    `;
  }

  return L.divIcon({
    html: pinHtml(inner, popIn, status.status === "high"),
    className: "",
    iconSize: [40, 52],
    iconAnchor: [20, 49],
  });
}

interface Props {
  location: Location;
  status: AggregatedStatus;
  /** Marker's position in the list — drives the pop-in stagger on first load. */
  index?: number;
  /** True only during the map's initial mount window (see Map.tsx) — plays
   * the first-load pop-in; false on every later render. */
  animateIn?: boolean;
  onOpen?: () => void;
}

const STAGGER_MS = 65;

/** Just the marker. Tapping it selects the location; the details render in
 * LocationDetailSheet (a slide-up panel / docked card, every viewport). */
export function LocationMarker({ location, status, index = 0, animateIn = false, onOpen }: Props) {
  return (
    <Marker
      position={[location.lat, location.lng]}
      icon={buildIcon(status, animateIn ? index * STAGGER_MS : null)}
      eventHandlers={{ click: () => onOpen?.() }}
    />
  );
}
