"use client";

import type { ReactNode } from "react";
import { DepartmentReportList } from "@/components/DepartmentReportList";
import { NoteComposer } from "@/components/NoteComposer";
import { LocationNotes } from "@/components/LocationNotes";
import { ReportSparkline } from "@/components/ReportSparkline";
import { estimateMinutes } from "@/lib/estimateMinutes";
import { useLocale } from "@/lib/i18n/LocaleContext";
import type { AggregatedStatus } from "@/lib/aggregateStatus";
import type { DepartmentWithStatus } from "@/components/DepartmentReportList";
import type { Location, LocationNote } from "@/types/database";

interface Props {
  location: Location;
  status: AggregatedStatus;
  departments: DepartmentWithStatus[];
  notes: LocationNote[];
}

const STATUS_DOT_CLASS: Record<AggregatedStatus["status"], string> = {
  low: "bg-status-low",
  medium: "bg-status-medium",
  high: "bg-status-high",
  stale: "bg-muted-bg border border-dashed border-muted",
  "no-data": "bg-muted-bg",
};

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-[0.7rem] font-semibold tracking-[0.09em] text-muted uppercase">
      {children}
    </h3>
  );
}

/** The guts of a location's detail view — name, contact actions, status,
 * notes, per-department reporting. Shared between the desktop map popup
 * (LocationMarker) and the mobile bottom sheet (LocationDetailSheet) so
 * the two surfaces can't drift out of sync.
 *
 * Laid out as titled sections separated by hairlines rather than stacked
 * tinted cards — the status "hero" (a large minute estimate + a word) and
 * a small volume sparkline carry the top; colour is only ever a small
 * indicator dot, never a fill. */
export function LocationDetailContent({ location, status, departments, notes }: Props) {
  const { t } = useLocale();
  const minutes = estimateMinutes(status.status);
  const lowConfidence = status.confidence === "low";

  const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;
  const actionClass =
    "flex min-h-11 flex-1 items-center justify-center rounded-lg border border-primary/40 px-3 text-sm font-medium text-primary transition-colors duration-200 hover:bg-primary/5";

  return (
    <div className="flex flex-col divide-y divide-line">
      <div className="pb-4">
        <p className="text-base leading-snug font-semibold text-ink">{location.name}</p>
        <p className="text-sm text-muted">{t.locationType[location.type]}</p>
        {location.address && <p className="mt-1 text-sm text-muted">{location.address}</p>}
      </div>

      <section className="flex flex-col gap-3 py-4">
        <SectionLabel>{t.location.sectionStatus}</SectionLabel>

        {status.source === "staff" && (
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-status-low/15 px-2.5 py-1 text-xs font-semibold text-status-low">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="h-3.5 w-3.5"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            {t.report.staffConfirmed}
          </span>
        )}

        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_DOT_CLASS[status.status]}`}
            />
            <span
              className={`text-[2.5rem] leading-none font-semibold tabular-nums whitespace-nowrap text-ink ${
                lowConfidence ? "opacity-70" : ""
              }`}
            >
              {minutes === null ? t.estimate.none : t.estimate.label(minutes)}
            </span>
          </div>

          <ReportSparkline
            locationId={location.id}
            className="h-8 w-24 shrink-0 text-muted"
          />
        </div>

        <div>
          <p className="text-base font-medium text-ink">{t.status[status.status]}</p>
          <p className="mt-1 text-xs text-muted">
            {status.minutesAgo === null
              ? t.report.neverReported
              : t.report.updatedAgo(status.minutesAgo)}
            {" · "}
            {t.report.reportsCountLastHour(status.reportsLastHour)}
            {status.confidence === "medium" && ` · ${t.confidence.mediumNote}`}
          </p>
          {lowConfidence && (
            <p className="mt-1 text-xs font-medium text-status-medium">
              {t.confidence.lowNote}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <a
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className={actionClass}
          >
            {t.location.getDirections}
          </a>
          {location.phone && (
            <a href={`tel:${location.phone}`} className={actionClass}>
              {t.location.call}
            </a>
          )}
        </div>
      </section>

      {departments.length > 0 && (
        <section className="flex flex-col gap-2 py-4">
          <SectionLabel>{t.location.sectionDepartments}</SectionLabel>
          <p className="text-sm text-muted">{t.report.prompt}</p>
          <DepartmentReportList location={location} departments={departments} />
        </section>
      )}

      <section className="flex flex-col gap-3 pt-4">
        <SectionLabel>{t.location.sectionNotes}</SectionLabel>
        <LocationNotes notes={notes} />
        <NoteComposer location={location} />
      </section>
    </div>
  );
}
