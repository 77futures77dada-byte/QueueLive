"use client";

import L from "leaflet";
import { Marker } from "react-leaflet";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { estimateMinutes } from "@/lib/estimateMinutes";
import type { AggregatedStatus } from "@/lib/aggregateStatus";
import type { Location } from "@/types/database";

// The marker is now a pill showing a headline minute estimate, not an
// abstract colored pin — the Google Maps ETA / appointment-app pattern.
// Color still carries the status at a glance, but the number is the point:
// no click needed to see roughly how long the wait is.
const STATUS_BG: Record<"low" | "medium" | "high", string> = {
  low: "var(--status-low)",
  medium: "var(--status-medium)",
  high: "var(--status-high)",
};
const PILL_WIDTH = 68;
const PILL_HEIGHT = 26;
const TAIL_HEIGHT = 6;

// No estimate to show at all (no-data or expired/stale) doesn't get a pill —
// a full-weight pill with a dash inside reads as "this place has a status,
// and that status is unknown", which is a heavier claim than "we simply
// have nothing to show here". A small light dot, half the pill's height,
// makes the no-info state visually recede instead of competing with real
// estimates for attention.
const DOT_DIAMETER = 14;
// Muted but still clearly visible against the (desaturated) basemap — it
// should read as "nothing to report here", not vanish.
const DOT_BG = "rgba(108, 105, 97, 0.62)";

interface EstimateText {
  estimate: { label: (minutes: number) => string; none: string };
}

function buildIcon(status: AggregatedStatus, t: EstimateText, appearDelayMs: number | null) {
  const minutes = estimateMinutes(status.status);

  // Only set on a marker's very first render (see LocationMarker below) —
  // a quiet scale+fade pop-in, staggered per marker. `both` keeps the
  // pre-animation state (scale .8 / opacity 0) applied during the delay so
  // later markers don't flash at full size before their turn.
  const popIn =
    appearDelayMs === null
      ? ""
      : `animation: marker-pop-in 0.3s ease-out ${appearDelayMs}ms both;`;

  if (minutes === null) {
    const html = `
      <div style="width:${DOT_DIAMETER}px; height:${DOT_DIAMETER}px; border-radius:50%; background:${DOT_BG}; border:1.5px solid white; box-shadow:0 1px 2px rgba(51,50,46,0.25); ${popIn}"></div>
    `;
    return L.divIcon({
      html,
      className: "",
      iconSize: [DOT_DIAMETER, DOT_DIAMETER],
      iconAnchor: [DOT_DIAMETER / 2, DOT_DIAMETER / 2],
      popupAnchor: [0, -DOT_DIAMETER / 2],
    });
  }

  const bg = STATUS_BG[status.status as "low" | "medium" | "high"];
  const label = t.estimate.label(minutes);
  const pillClass = status.status === "high" ? "marker-pill-high" : "";

  const html = `
    <div style="display:flex; flex-direction:column; align-items:center; width:${PILL_WIDTH}px; ${popIn}">
      <div class="${pillClass}" style="display:flex; align-items:center; justify-content:center; width:100%; height:${PILL_HEIGHT}px; border-radius:999px; background:${bg}; color:white; font-size:11px; font-weight:700; border:2px solid white; box-shadow:0 2px 4px rgba(51,50,46,0.35); white-space:nowrap;">
        ${label}
      </div>
      <div style="width:0; height:0; border-left:5px solid transparent; border-right:5px solid transparent; border-top:${TAIL_HEIGHT}px solid ${bg}; margin-top:-1px;"></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: "",
    iconSize: [PILL_WIDTH, PILL_HEIGHT + TAIL_HEIGHT],
    iconAnchor: [PILL_WIDTH / 2, PILL_HEIGHT + TAIL_HEIGHT],
    popupAnchor: [0, -(PILL_HEIGHT + TAIL_HEIGHT)],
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
 * LocationDetailSheet (a slide-up panel, every viewport) rather than a
 * Leaflet popup — the full status + per-department reporting + note
 * composer is far too tall for an anchored popup to hold without clipping. */
export function LocationMarker({ location, status, index = 0, animateIn = false, onOpen }: Props) {
  const { t } = useLocale();

  return (
    <Marker
      position={[location.lat, location.lng]}
      icon={buildIcon(status, t, animateIn ? index * STAGGER_MS : null)}
      eventHandlers={{ click: () => onOpen?.() }}
    />
  );
}
