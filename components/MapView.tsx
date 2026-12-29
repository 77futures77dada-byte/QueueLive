"use client";

import "leaflet/dist/leaflet.css";
import { divIcon } from "leaflet";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AttributionControl, MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet";
import { useStatus, WaitLine } from "./Wait";
import { liveText } from "@/lib/i18n/live";
import { routeHref, telHref, type HospitalRow } from "@/lib/links";
import { usePosition } from "@/lib/live";
import type { Locale } from "@/lib/locales";
import { currentWait, gaugeLevel } from "@/lib/status";
import { gaugeBars, Icon } from "./Signs";
import Link from "next/link";

const FLY_SECONDS = 0.35;
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const meIcon = divIcon({ className: "me", iconSize: [26, 26] });

/** Which way each label opens, so that four of them fit on a narrow phone. */
const OPENS: Record<HospitalRow["slug"], string> = {
  perh: "flag-up-right",
  lastehaigla: "flag-down-right",
  "laane-tallinna": "flag-up-right",
  "ida-tallinna": "flag-down-left",
};

function Camera({ rows, target }: { rows: HospitalRow[]; target: HospitalRow | undefined }) {
  const map = useMap();
  useEffect(() => {
    const animate = !calm();
    if (target) {
      map.flyTo([target.lat, target.lng], 15, { animate, duration: FLY_SECONDS });
    } else {
      map.flyToBounds(
        rows.map((r) => [r.lat, r.lng] as [number, number]),
        { paddingTopLeft: [72, 100], paddingBottomRight: [40, 90], animate, duration: FLY_SECONDS }
      );
    }
  }, [map, rows, target]);

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

function Flag({
  row,
  lang,
  active,
  onPick,
}: {
  row: HospitalRow;
  lang: Locale;
  active: boolean;
  onPick: (slug: string) => void;
}) {
  const t = liveText[lang];
  const wait = currentWait(useStatus(row.dbId).status);
  const label = wait
    ? `<svg viewBox="0 0 44 32" width="33" height="24" aria-hidden="true">${gaugeBars(gaugeLevel(wait))}</svg>${t.nowLabel} ${t.waits[wait]}`
    : row.published
      ? `${t.usually} ${row.usual}`
      : t.unpublished;
  const icon = useMemo(
    () =>
      divIcon({
        className: `spot ${OPENS[row.slug]}${active ? " flag-on" : ""}`,
        iconSize: [0, 0],
        // Our own strings only, nothing typed by people gets here.
        html: `<span class="flag"><b>${row.mapName}</b><span>${label}</span></span>`,
      }),
    [active, label, row.mapName, row.slug]
  );
  return (
    <Marker
      position={[row.lat, row.lng]}
      icon={icon}
      zIndexOffset={active ? 1000 : 0}
      eventHandlers={{ click: () => onPick(row.slug) }}
    />
  );
}

export default function MapView({
  lang,
  rows,
  focus,
  isMap,
  details,
}: {
  lang: Locale;
  rows: HospitalRow[];
  focus: string | undefined;
  isMap: boolean;
  details: string;
}) {
  const router = useRouter();
  const t = liveText[lang];
  const { coords } = usePosition();
  const [picked, setPicked] = useState<string>();
  const target = rows.find((r) => r.slug === (isMap ? picked : focus));

  function pick(slug: string) {
    if (isMap) setPicked(slug);
    else router.push(`/${lang}/hospital/${slug}`);
  }

  return (
    <>
      <MapContainer
        center={[59.4175, 24.72]}
        zoom={12}
        attributionControl={false}
        zoomAnimation={!calm()}
        fadeAnimation={false}
        scrollWheelZoom={false}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <AttributionControl prefix={false} />
        <Camera rows={rows} target={target} />
        {coords && <Marker position={coords} icon={meIcon} interactive={false} />}
        {coords && target && (
          <Polyline
            positions={[coords, target]}
            pathOptions={{ color: "var(--accent)", weight: 6, dashArray: "1 12", lineCap: "round" }}
          />
        )}
        {rows.map((row) => (
          <Flag key={row.slug} row={row} lang={lang} active={row === target} onPick={pick} />
        ))}
      </MapContainer>
      {isMap && target && (
        <div className="map-card panel" aria-live="polite">
          <Link href={`/${lang}/hospital/${target.slug}`} className="place">
            <strong>{target.name}</strong>
            <span className="mt-1 block">
              <WaitLine lang={lang} dbId={target.dbId} usual={target.usual} published={target.published} />
            </span>
            <span className="block text-base">{t.order}</span>
            <span className="link">{details}</span>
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
