import type { BrowserContext } from "@playwright/test";

const HOST = "https://tiles.openfreemap.org";
// The smallest real vector tile: one layer "water" with one square over the whole tile.
const TILE = Buffer.from(
  "1a200a057761746572" + "121218032" + "20e" + "0900001a804000008040ff3f000f" + "288020" + "7802",
  "hex"
);

/** Tests must not load the public map server. "slow" never answers. */
export function mockMap(context: BrowserContext, mode: "ok" | "down" | "slow" = "ok") {
  return context.route(`${HOST}/**`, (route) => {
    if (mode === "slow") return;
    if (mode === "down") return route.abort();
    const headers = { "access-control-allow-origin": "*" };
    if (route.request().url() === `${HOST}/planet`)
      return route.fulfill({
        headers,
        json: { tilejson: "3.0.0", tiles: [`${HOST}/planet/test/{z}/{x}/{y}.pbf`], maxzoom: 14 },
      });
    return route.fulfill({ headers, contentType: "application/x-protobuf", body: TILE });
  });
}
