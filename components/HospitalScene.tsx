/** Flat line-art hospital scene for the empty right half of the desktop
 * landing. Deliberately quiet — thin strokes, a near-neutral duotone, one
 * blue accent from the app palette, no animation (the drifting characters
 * belonged to the previous, louder look). Hidden below lg; purely
 * decorative, so aria-hidden. */

const STROKE = "#3c3a35";
const PAPER = "#fdfdfb";
const SHADE = "#ecebe6";
const BLUE = "#2b86c4";
const BLUE_SOFT = "#dfeaf3";
const SKIN = "#efd9c8";
const GREEN = "#e3ede6";
const GROUND = "#d9d6cf";

interface Props {
  className?: string;
}

export function HospitalScene({ className }: Props) {
  return (
    <svg
      viewBox="0 0 440 360"
      className={className}
      role="presentation"
      aria-hidden="true"
      fill="none"
      stroke={STROKE}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* ground */}
      <line x1="8" y1="316" x2="432" y2="316" stroke={GROUND} strokeWidth={2.4} />

      {/* shrubs */}
      <circle cx="30" cy="302" r="14" fill={GREEN} />
      <circle cx="414" cy="300" r="17" fill={GREEN} />
      <circle cx="398" cy="306" r="11" fill={GREEN} />

      {/* left low wing */}
      <rect x="44" y="196" width="52" height="120" fill={PAPER} />
      <rect x="56" y="214" width="12" height="12" fill={BLUE_SOFT} />
      <rect x="74" y="214" width="12" height="12" fill={BLUE_SOFT} />
      <rect x="56" y="238" width="12" height="12" fill={BLUE_SOFT} />
      <rect x="74" y="238" width="12" height="12" fill={BLUE_SOFT} />

      {/* main block */}
      <rect x="96" y="86" width="208" height="230" fill={PAPER} />
      <rect x="86" y="72" width="228" height="16" fill={SHADE} />

      {/* facade emblem */}
      <circle cx="200" cy="108" r="13" fill={PAPER} />
      <g fill={BLUE} stroke="none">
        <rect x="192" y="105" width="16" height="6" rx="1" />
        <rect x="197" y="100" width="6" height="16" rx="1" />
      </g>

      {/* window grid */}
      {[140, 180, 220, 260].flatMap((y) =>
        [116, 160, 204, 248].map((x) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width="28"
            height="22"
            fill={(x + y) % 3 === 0 ? BLUE_SOFT : SHADE}
          />
        ))
      )}

      {/* entrance + canopy */}
      <rect x="170" y="260" width="60" height="56" fill={SHADE} />
      <line x1="200" y1="260" x2="200" y2="316" />
      <rect x="156" y="248" width="88" height="12" fill={BLUE} stroke="none" />
      <line x1="156" y1="248" x2="244" y2="248" />

      {/* right wing */}
      <rect x="304" y="150" width="92" height="166" fill={PAPER} />
      {[168, 202, 236, 270].flatMap((y) =>
        [318, 352].map((x) => (
          <rect key={`r${x}-${y}`} x={x} y={y} width="24" height="18" fill={SHADE} />
        ))
      )}

      {/* two doctors standing in front of the entrance, foreground (feet
          just past the ground line for a touch of depth) */}
      {[184, 218].map((cx, i) => (
        <g key={cx}>
          <path
            d={`M${cx - 17} 338 L${cx - 12} 288 Q${cx} 278 ${cx + 12} 288 L${cx + 17} 338 Z`}
            fill={PAPER}
          />
          <line x1={cx} y1="292" x2={cx} y2="336" stroke={SHADE} />
          <circle cx={cx} cy="272" r="11" fill={SKIN} />
          {i === 0 ? (
            <path d={`M${cx - 7} 291 q7 15 14 0`} stroke={BLUE} />
          ) : (
            <path d={`M${cx - 7} 289 v11 a7 7 0 0 0 14 0 v-11`} stroke={BLUE} />
          )}
        </g>
      ))}
    </svg>
  );
}
