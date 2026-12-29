import assert from "node:assert/strict";
import { test } from "node:test";
import { shortHours } from "../lib/i18n/short.ts";
import { fitAll, spread, type Spot } from "../lib/spread.ts";

const PLACES = [
  [59.397194, 24.703335],
  [59.397715, 24.701503],
  [59.42701, 24.75573],
  [59.430449, 24.691846],
];
/** Where the four hospitals are on the screen at a given zoom. */
const at = (zoom: number, sizes: number[]): Spot[] => {
  const world = 512 * 2 ** zoom;
  return PLACES.map(([lat, lng], i) => ({
    x: (lng / 360) * world,
    y: (-Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI)) * world,
    w: sizes[i],
    h: 48,
  }));
};

test("labels never touch, at any zoom and with any of them selected", () => {
  for (let zoom = 9; zoom <= 18; zoom += 0.25)
    for (const open of [-1, 0, 1, 2, 3]) {
      const spots = at(zoom, [64, 100, 100, 130].map((w, i) => (i === open ? 190 : w)));
      const shifts = spread(spots);
      const boxes = spots.map((s, i) => ({ x: s.x + shifts[i].dx, y: s.y + shifts[i].dy, w: s.w, h: s.h }));
      boxes.forEach((a, i) =>
        boxes.slice(0, i).forEach((b) => {
          const free = Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2;
          assert.ok(free, `zoom ${zoom}, selected ${open}`);
        })
      );
    }
});

test("a label alone stands above its dot and does not jump without a reason", () => {
  const [spot] = at(12, [100, 0, 0, 0]);
  assert.deepEqual(spread([spot]), [{ dx: 0, dy: -38 }]);
  const spots = at(12, [64, 100, 100, 130]);
  const first = spread(spots);
  assert.deepEqual(spread(spots, first), first);
  // Regionaalhaigla is north of Lastehaigla, so its label goes up and the lines do not cross.
  assert.ok(first[1].dy < 0 && first[0].dy > 0);
});

test("hours get short, numbers and words around them stay", () => {
  for (const [lang, long, short] of [
    ["ru", "3–6 часов", "3–6 ч"],
    ["ru", "больше 4 часов", "больше 4 ч"],
    ["ru", "до 1 часа", "до 1 ч"],
    ["et", "üle 4 tunni", "üle 4 t"],
    ["et", "3–6 tundi", "3–6 t"],
    ["en", "up to 6 hours", "up to 6 h"],
    ["en", "under 1 hour", "under 1 h"],
  ] as const)
    assert.equal(shortHours(long, lang), short);
});

test("the first view holds all four labels, on the smallest phone too", () => {
  const points = at(0, [0, 0, 0, 0]).map(({ x, y }) => ({ x: x / 512, y: y / 512 }));
  const sizes = [64, 130, 100, 130].map((w, i) => ({ w, h: i === 1 ? 66 : 44 }));
  for (const room of [{ width: 276, height: 190 }, { width: 306, height: 394 }, { width: 900, height: 730 }]) {
    const view = fitAll(points, sizes, room);
    assert.ok(view, JSON.stringify(room));
    points.forEach((p, i) => {
      const x = p.x * view.world + view.shifts[i].dx - view.x;
      const y = p.y * view.world + view.shifts[i].dy - view.y;
      assert.ok(Math.abs(x) + sizes[i].w / 2 <= room.width / 2 + 0.01);
      assert.ok(Math.abs(y) + sizes[i].h / 2 <= room.height / 2 + 0.01);
    });
  }
});
