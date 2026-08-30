"use client";

import { motion } from "framer-motion";
import { useReportSubmit } from "@/lib/useReportSubmit";
import { ReportConfirmationButtons } from "@/components/ReportConfirmationButtons";
import { SuccessCheck } from "@/components/SuccessCheck";
import { DoctorCharacter, departmentCharacter } from "@/components/DoctorCharacter";
import { useLocale } from "@/lib/i18n/LocaleContext";
import type { AggregatedStatus } from "@/lib/aggregateStatus";
import type { Department, Location, LoadLevel } from "@/types/database";

const STATUS_DOT_CLASS: Record<AggregatedStatus["status"], string> = {
  low: "bg-status-low",
  medium: "bg-status-medium",
  high: "bg-status-high",
  stale: "border border-dashed border-muted",
  "no-data": "bg-muted-bg",
};

export interface DepartmentWithStatus extends Department {
  status: AggregatedStatus;
}

interface RowProps {
  location: Location;
  department: DepartmentWithStatus;
}

function DepartmentRow({ location, department }: RowProps) {
  const { t } = useLocale();
  const { state, busy, submit } = useReportSubmit(location);

  const LEVELS: { level: LoadLevel; label: string; className: string }[] = [
    {
      level: "low",
      label: t.statusShort.low,
      className: "bg-status-low/15 text-status-low hover:bg-status-low/25",
    },
    {
      level: "medium",
      label: t.statusShort.medium,
      className: "bg-status-medium/15 text-status-medium hover:bg-status-medium/25",
    },
    {
      level: "high",
      label: t.statusShort.high,
      className: "bg-status-high/15 text-status-high hover:bg-status-high/25",
    },
  ];

  return (
    <div className="flex flex-col gap-1.5 py-2">
      <div className="flex items-center gap-2">
        {/* Fixed 32px slot reserved up front so the character popping in on
            open can't nudge the name (no layout shift). The animation
            replays every time this row mounts — i.e. each time the popup /
            sheet / sidebar row is opened. */}
        <motion.span
          aria-hidden
          className="flex h-8 w-8 shrink-0 items-center justify-center"
          initial={{ scale: 0, rotate: -12 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 11, mass: 0.6 }}
        >
          <DoctorCharacter kind={departmentCharacter(department.slug)} className="h-7 w-7" />
        </motion.span>
        <span
          aria-hidden
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_DOT_CLASS[department.status.status]}`}
        />
        <p className="text-sm font-medium text-ink">
          {t.departments[department.slug as keyof typeof t.departments] ?? department.name}
        </p>
      </div>

      {department.status.lastReportId && (
        <div className="pl-4.5">
          <ReportConfirmationButtons reportId={department.status.lastReportId} />
        </div>
      )}

      {state.phase === "success" ? (
        <p className="flex items-center gap-1.5 pl-4.5 text-xs font-medium text-primary">
          <SuccessCheck className="h-4 w-4 shrink-0" />
          {t.report.success}
        </p>
      ) : (
        <div className="flex flex-wrap gap-1.5 pl-4.5">
          {LEVELS.map(({ level, label, className }) => (
            <button
              key={level}
              type="button"
              disabled={busy}
              onClick={() => submit(level, department.id)}
              className={`min-h-11 min-w-11 shrink-0 rounded-full px-3 text-xs font-medium transition-colors duration-200 disabled:opacity-50 ${className}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {state.phase === "error" && (
        <p className="pl-4.5 text-xs text-status-high">{state.message}</p>
      )}
    </div>
  );
}

interface Props {
  location: Location;
  departments: DepartmentWithStatus[];
}

/** Per-department queue reporting: each department gets its own status dot
 * and its own set of level buttons, replacing the old single
 * report-for-the-whole-location control. Shared between the map popup and
 * the sidebar's expanded row. */
export function DepartmentReportList({ location, departments }: Props) {
  if (departments.length === 0) return null;

  return (
    <div className="flex flex-col divide-y divide-black/5">
      {departments.map((department) => (
        <DepartmentRow key={department.id} location={location} department={department} />
      ))}
    </div>
  );
}
