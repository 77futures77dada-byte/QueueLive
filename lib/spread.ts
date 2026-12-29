export interface Spot {
  /** The true place on the screen. */
  x: number;
  y: number;
  /** Size of the label. */
  w: number;
  h: number;
}
/** From the true place to the middle of its label. */
export interface Shift {
  dx: number;
  dy: number;
}
interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** From the dot to the edge of its label. */
const LEG = 14;
const GAP = 8;
const DOT = 11;

/** Places around the dot, the best first. */
function places({ w, h }: Spot): Shift[] {
  const x = w / 2;
  const y = h / 2 + LEG;
  const side = x + LEG;
  const near = [
    { dx: 0, dy: -y },
    { dx: 0, dy: y },
    { dx: side, dy: 0 },
    { dx: -side, dy: 0 },
    { dx: x, dy: -y },
    { dx: -x, dy: -y },
    { dx: x, dy: y },
    { dx: -x, dy: y },
  ];
  const step = h + GAP;
  return [
    ...near,
    { dx: 0, dy: -y - step },
    { dx: 0, dy: y + step },
    { dx: side, dy: -step },
    { dx: -side, dy: -step },
    { dx: side, dy: step },
    { dx: -side, dy: step },
    { dx: 0, dy: -y - 2 * step },
    { dx: 0, dy: y + 2 * step },
  ];
}

/**
 * Finds a place for every label so that no two of them touch. The dots stay where
 * the hospitals are, only the labels move. `before` keeps a label from jumping
 * when its old place is still free, `within` is where labels are wanted.
 */
export function spread(spots: Spot[], before: Shift[] = [], within?: Box): Shift[] {
  const options = spots.map(places);
  let best = options.map((o) => o[0]);
  let bestCost = Infinity;

  const cost = (i: number, k: number, chosen: Shift[]) => {
    const a = spots[i];
    const at = options[i][k];
    const old = before[i];
    let sum = k + (old && (Math.abs(old.dx - at.dx) > a.w / 2 || Math.abs(old.dy - at.dy) > a.h / 2) ? 4 : 0);
    const left = a.x + at.dx - a.w / 2;
    const top = a.y + at.dy - a.h / 2;
    if (
      within &&
      (left < within.left || left + a.w > within.right || top < within.top || top + a.h > within.bottom)
    )
      sum += 200;
    spots.forEach((b, j) => {
      if (j === i) return;
      // Somebody else's dot under the label.
      if (b.x > left - DOT && b.x < left + a.w + DOT && b.y > top - DOT && b.y < top + a.h + DOT) sum += 20;
      // Its line would cross a close neighbour.
      const near = Math.hypot(b.x - a.x, b.y - a.y) < 2 * LEG;
      if (near && (b.x - a.x) * at.dx + (b.y - a.y) * at.dy > 0) sum += 1.5;
      if (j > i) return;
      const other = chosen[j];
      const x = (a.w + b.w) / 2 + GAP - Math.abs(a.x + at.dx - b.x - other.dx);
      const y = (a.h + b.h) / 2 + GAP - Math.abs(a.y + at.dy - b.y - other.dy);
      if (x > 0 && y > 0) sum += 1000 + Math.min(x, y);
    });
    return sum;
  };

  const go = (i: number, chosen: Shift[], total: number) => {
    if (total >= bestCost) return;
    if (i === spots.length) {
      best = [...chosen];
      bestCost = total;
      return;
    }
    options[i].forEach((shift, k) => go(i + 1, [...chosen, shift], total + cost(i, k, chosen)));
  };
  go(0, [], 0);
  return best;
}

/**
 * The closest view in which every label fits into the free part of the screen.
 * Points are 0 to 1 across the whole world map, as MapLibre's MercatorCoordinate.
 */
export function fitAll(
  points: { x: number; y: number }[],
  sizes: { w: number; h: number }[],
  room: { width: number; height: number }
) {
  const look = (zoom: number, split?: { x: number; y: number }) => {
    const world = 512 * 2 ** zoom;
    const spots = points.map((p, i) => ({ x: p.x * world, y: p.y * world, ...sizes[i] }));
    const dots = around(spots.map((s) => ({ x: s.x, y: s.y, w: 2 * DOT, h: 2 * DOT })));
    // The room left over beside the dots, shared between the two sides.
    const x = room.width - (dots.right - dots.left);
    const y = room.height - (dots.bottom - dots.top);
    if (x < 0 || y < 0) return null;
    const shifts = spread(
      spots,
      [],
      split && {
        left: dots.left - x * split.x,
        right: dots.right + x * (1 - split.x),
        top: dots.top - y * split.y,
        bottom: dots.bottom + y * (1 - split.y),
      }
    );
    const all = around([
      ...spots.map((s, i) => ({ ...s, x: s.x + shifts[i].dx, y: s.y + shifts[i].dy })),
      ...spots.map((s) => ({ x: s.x, y: s.y, w: 2 * DOT, h: 2 * DOT })),
    ]);
    const hidesDot = spots.some((s, i) =>
      spots.some(
        (dot, j) =>
          i !== j &&
          Math.abs(dot.x - s.x - shifts[i].dx) < s.w / 2 &&
          Math.abs(dot.y - s.y - shifts[i].dy) < s.h / 2
      )
    );
    const fits =
      !hidesDot && all.right - all.left <= room.width && all.bottom - all.top <= room.height;
    return { fits, tidy: !split, zoom, shifts, world, x: (all.left + all.right) / 2, y: (all.top + all.bottom) / 2 };
  };
  for (let zoom = 14; zoom >= 10.5; zoom -= 0.25) {
    const view = look(zoom);
    if (view?.fits) return view;
  }
  // A small phone: the labels have to give way to the edges.
  for (let zoom = 11; zoom >= 9; zoom -= 0.25)
    for (const y of [0.5, 0.7, 0.3])
      for (const x of [0.5, 0.7, 0.3]) {
        const view = look(zoom, { x, y });
        if (view?.fits) return view;
      }
  return look(9);
}

const around = (boxes: Spot[]): Box => ({
  left: Math.min(...boxes.map((b) => b.x - b.w / 2)),
  right: Math.max(...boxes.map((b) => b.x + b.w / 2)),
  top: Math.min(...boxes.map((b) => b.y - b.h / 2)),
  bottom: Math.max(...boxes.map((b) => b.y + b.h / 2)),
});
