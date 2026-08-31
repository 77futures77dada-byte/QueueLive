import type { CSSProperties } from "react";

export type DoctorKind = "magnifier" | "stethoscope" | "syringe";

/** Maps a department slug to the character that represents it, used both on
 * the landing (decorative) and inside a location's department list. */
export function departmentCharacter(slug: string): DoctorKind {
  switch (slug) {
    case "surgery":
      return "syringe";
    case "trauma":
      return "magnifier";
    default:
      // internal-medicine / general
      return "stethoscope";
  }
}

interface Props {
  kind: DoctorKind;
  className?: string;
  style?: CSSProperties;
  title?: string;
}

// Flat / line-art, no gradients. Drawn from the app's theme tokens so the
// characters flip with light/dark; skin stays a fixed warm tan. Every
// character shares the same head/coat so the three read as one set.
const INK = "var(--ink)";
const COAT = "var(--paper)";
const COAT_SHADE = "var(--muted-bg)";
const BLUE = "var(--primary)";
const BLUE_SOFT = "var(--primary-tint)";
const SKIN = "#e6c6ac";

export function DoctorCharacter({ kind, className, style, title }: Props) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      style={style}
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {/* shoulders / coat */}
      <path
        d="M14 60c0-9 8-16 18-16s18 7 18 16z"
        fill={COAT}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M32 44c3 4 3 10 3 16h-6c0-6 0-12 3-16z" fill={COAT_SHADE} />
      {/* collar */}
      <path
        d="M26 45l6 6 6-6"
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* neck */}
      <rect x="29" y="38" width="6" height="8" fill={SKIN} />
      {/* head */}
      <circle cx="32" cy="27" r="11" fill={SKIN} stroke={INK} strokeWidth="2" />
      {/* surgical cap */}
      <path
        d="M21 25a11 11 0 0 1 22 0c0 1-1 2-2 2H23c-1 0-2-1-2-2z"
        fill={BLUE}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M24 21c3-3 13-3 16 0" stroke={BLUE_SOFT} strokeWidth="2" strokeLinecap="round" fill="none" />
      {/* mask */}
      <path
        d="M24 29h16v4a8 8 0 0 1-16 0z"
        fill={COAT}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M24 31h16M24 33.5h16" stroke={COAT_SHADE} strokeWidth="1.5" />
      <path d="M24 30l-4-2M40 30l4-2" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      {/* eyes */}
      <circle cx="28" cy="26" r="1.5" fill={INK} />
      <circle cx="36" cy="26" r="1.5" fill={INK} />

      {kind === "magnifier" && (
        <g stroke={INK} strokeWidth="2" strokeLinecap="round">
          <line x1="51" y1="35" x2="58" y2="42" />
          <circle cx="47" cy="31" r="7" fill={BLUE_SOFT} fillOpacity="0.45" />
          <circle cx="47" cy="31" r="7" fill="none" />
        </g>
      )}

      {kind === "stethoscope" && (
        <g fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round">
          <path d="M23 24c-4 3-5 10-3 17 2 6 6 10 12 10s10-4 12-10c2-7 1-14-3-17" />
          <circle cx="44" cy="53" r="3.5" fill={BLUE} />
        </g>
      )}

      {kind === "syringe" && (
        <g stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="40" y="40" width="14" height="6" rx="1" transform="rotate(45 47 43)" fill={BLUE_SOFT} />
          <line x1="37" y1="37" x2="34" y2="34" />
          <line x1="52" y1="52" x2="56" y2="56" />
          <line x1="44" y1="38" x2="49" y2="43" />
        </g>
      )}
    </svg>
  );
}
