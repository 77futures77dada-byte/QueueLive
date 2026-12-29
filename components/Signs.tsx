// One icon family: stroke icons on a 24 grid from art/export/icons, plus arrow,
// pin, map and signpost drawn in the same manner. Decorative: the text beside
// an icon always says the same thing.

const PATHS = {
  call: <path d="M3 5Q3 3 5 3H8L10 8L7.8 10.2Q9.5 14.2 13.8 16.2L16 14L21 16V19Q21 21 19 21C10.8 20.7 3.3 13.2 3 5Z" />,
  route: (
    <>
      <circle cx="5" cy="18" r="2.5" />
      <circle cx="18.5" cy="6" r="2.5" />
      <path d="M7.5 18H17a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h9" />
    </>
  ),
  check: <path className="check-path" pathLength={1} d="M4 12L9.5 17.5L20 6.5" />,
  entrance: <path d="M11 4H19Q21 4 21 6V18Q21 20 19 20H11M3 12H15M10 7L15 12L10 17" />,
  parking: <path d="M3 8V4H7M17 4H21V8M3 16V20H7M17 20H21V16M5 13L7.5 8H16.5L19 13V16H5ZM5 12H19" />,
  bus: (
    <>
      <rect x="5" y="3" width="14" height="16" rx="3" />
      <path d="M5 12H19M8 19V21M16 19V21M9 15.5h.2M15 15.5h.2M10 6H14" />
    </>
  ),
  wait: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7V12L16 14" />
    </>
  ),
  adult: (
    <>
      <circle cx="12" cy="6.5" r="3.5" />
      <path d="M4 21V19C4 11 20 11 20 19V21Z" />
    </>
  ),
  arrow: <path d="M4 12H20M13.5 5.5L20 12L13.5 18.5" />,
  back: <path d="M20 12H4M10.5 5.5L4 12L10.5 18.5" />,
  pin: (
    <>
      <path d="M12 22C10 20 4 15 4 10A8 8 0 0 1 20 10C20 15 14 20 12 22Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  map: <path d="M3 6.5L9 4L15 6.5L21 4V17.5L15 20L9 17.5L3 20ZM9 4V17.5M15 6.5V20" />,
  help: <path d="M12 21V3M12 5H18L21 8L18 11H12M12 12H6L3 15L6 18H12" />,
  speak: <path d="M5 4H19Q21 4 21 6V14Q21 16 19 16H12L7 20V16H5Q3 16 3 14V6Q3 4 5 4ZM8 10h.1M12 10h.1M16 10h.1" />,
  list: <path d="M9 6H20M9 12H20M9 18H20M4 6h.1M4 12h.1M4 18h.1" />,
  close: <path d="M5.5 5.5L18.5 18.5M18.5 5.5L5.5 18.5" />,
  full: <path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15" />,
  unfull: <path d="M9 4V9H4M20 9H15V4M15 20V15H20M4 15H9V20" />,
  plus: <path d="M12 5V19M5 12H19" />,
  minus: <path d="M5 12H19" />,
  bag: <path d="M4 8H20L19 20H5ZM8 8V7a4 4 0 0 1 8 0V8" />,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 26 }: { name: IconName; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}

/** The mark of the site: a place with a winding path inside. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className="text-accent" aria-hidden focusable="false">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M12 23C10 21 3 15 3 10A9 9 0 0 1 21 10C21 15 14 21 12 23ZM8 16C6 11 17 9 10 5H13C21 10 10 11 15 16Z"
      />
    </svg>
  );
}

const WAIT_COLOR = { 1: "var(--wait-low)", 2: "var(--wait-mid)", 3: "var(--wait-high)" };

/** Three bars. The words beside it carry the meaning, the colour only helps. */
export function Gauge({ level, width = 44 }: { level: 1 | 2 | 3; width?: number }) {
  return (
    <svg
      viewBox="0 0 44 32"
      width={width}
      height={(width * 32) / 44}
      aria-hidden
      focusable="false"
      dangerouslySetInnerHTML={{ __html: gaugeBars(level) }}
    />
  );
}

/** As a string, because map labels are plain HTML. */
export function gaugeBars(level: 1 | 2 | 3): string {
  return [1, 2, 3]
    .map(
      (n) =>
        `<rect x="${1 + (n - 1) * 15}" y="${31 - n * 10}" width="12" height="${n * 10}" rx="2.5" stroke-width="2" ` +
        `style="fill:${n > level ? "transparent" : WAIT_COLOR[level]};stroke:${n > level ? "var(--muted)" : "var(--ink)"}"/>`
    )
    .join("");
}

/** A still picture in the day and night version. Loads after the text and never moves it. */
export function Picture({
  name,
  width,
  height = width,
  className,
}: {
  name: string;
  width: number;
  height?: number;
  className?: string;
}) {
  return (
    <picture className="contents">
      <source srcSet={`/art/${name}_dark.webp`} media="(prefers-color-scheme: dark)" />
      <img
        src={`/art/${name}_light.webp`}
        alt=""
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        fetchPriority="low"
        className={className}
      />
    </picture>
  );
}
