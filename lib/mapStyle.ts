import type { ExpressionSpecification, LayerSpecification, StyleSpecification } from "maplibre-gl";

// Our own colours over OpenFreeMap tiles: their light style is too pale and the
// dark one is almost black. No icons, so the icon sheet (120 KB) is never fetched.

const HOST = "https://tiles.openfreemap.org";
const FONT = ["Noto Sans Regular"];

const LIGHT = {
  land: "#f3f1ea",
  homes: "#ebe8de",
  green: "#cfe3c4",
  care: "#f6dcd6",
  water: "#a3cbe0",
  house: "#dfdacd",
  lane: "#ffffff",
  laneEdge: "#b8b09d",
  road: "#ffe5a3",
  roadEdge: "#c99f4a",
  rail: "#8d8d88",
  text: "#2c3a37",
  halo: "#ffffff",
  waterText: "#1f5672",
};
const DARK: typeof LIGHT = {
  land: "#17211f",
  homes: "#1d2927",
  green: "#1d3a2b",
  care: "#3d2b2a",
  water: "#14465c",
  house: "#26332f",
  lane: "#4a5b57",
  laneEdge: "#0f1716",
  road: "#8f7a45",
  roadEdge: "#0f1716",
  rail: "#7b8683",
  text: "#e2e9e6",
  halo: "#101817",
  waterText: "#a5d3e8",
};

const byZoom = (...stops: number[]) =>
  ["interpolate", ["exponential", 1.5], ["zoom"], ...stops] as unknown as ExpressionSpecification;
const oneOf = (...classes: string[]): ExpressionSpecification => [
  "match",
  ["get", "class"],
  classes,
  true,
  false,
];

const BIG = oneOf("motorway", "trunk", "primary");
const MIDDLE = oneOf("secondary", "tertiary");
const SMALL = oneOf("minor", "service");

export function mapStyle(dark: boolean): StyleSpecification {
  const c = dark ? DARK : LIGHT;

  const fill = (
    id: string,
    layer: string,
    color: string,
    filter?: ExpressionSpecification
  ): LayerSpecification => ({
    id,
    type: "fill",
    source: "map",
    "source-layer": layer,
    ...(filter && { filter }),
    paint: { "fill-color": color },
  });

  const road = (
    id: string,
    filter: ExpressionSpecification,
    color: string,
    width: ExpressionSpecification,
    minzoom = 0
  ): LayerSpecification => ({
    id,
    type: "line",
    source: "map",
    "source-layer": "transportation",
    minzoom,
    filter,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": color, "line-width": width },
  });

  const label = (
    id: string,
    layer: string,
    size: ExpressionSpecification | number,
    more: { filter?: ExpressionSpecification; along?: boolean; color?: string; minzoom?: number }
  ): LayerSpecification => ({
    id,
    type: "symbol",
    source: "map",
    "source-layer": layer,
    minzoom: more.minzoom ?? 0,
    ...(more.filter && { filter: more.filter }),
    layout: {
      // Local names: they match the street signs.
      "text-field": ["get", "name"],
      "text-font": FONT,
      "text-size": size,
      "text-max-width": 7,
      "symbol-placement": more.along ? "line" : "point",
    },
    paint: {
      "text-color": more.color ?? c.text,
      "text-halo-color": c.halo,
      "text-halo-width": 1.8,
    },
  });

  return {
    version: 8,
    glyphs: `${HOST}/fonts/{fontstack}/{range}.pbf`,
    sources: { map: { type: "vector", url: `${HOST}/planet` } },
    layers: [
      { id: "land", type: "background", paint: { "background-color": c.land } },
      fill("homes", "landuse", c.homes, oneOf("residential", "suburb", "neighbourhood")),
      fill("green", "landcover", c.green, oneOf("wood", "grass")),
      fill("park", "park", c.green),
      fill("care", "landuse", c.care, oneOf("hospital")),
      fill("water", "water", c.water),
      {
        id: "river",
        type: "line",
        source: "map",
        "source-layer": "waterway",
        paint: { "line-color": c.water, "line-width": byZoom(11, 1, 16, 5) },
      },
      fill("house", "building", c.house),
      road("rail", oneOf("rail", "transit"), c.rail, byZoom(10, 0.8, 16, 2.5)),
      road("small-edge", SMALL, c.laneEdge, byZoom(12, 1, 14, 3, 18, 20), 12),
      road("middle-edge", MIDDLE, c.laneEdge, byZoom(10, 1.6, 14, 7, 18, 30)),
      road("big-edge", BIG, c.roadEdge, byZoom(9, 2, 14, 9, 18, 36)),
      road("small", SMALL, c.lane, byZoom(12, 0.6, 14, 2, 18, 17), 12),
      road("middle", MIDDLE, c.lane, byZoom(10, 1, 14, 5, 18, 26)),
      road("big", BIG, c.road, byZoom(9, 1.2, 14, 6.5, 18, 31)),
      label("street", "transportation_name", byZoom(12, 12, 16, 16), {
        filter: oneOf("motorway", "trunk", "primary", "secondary", "tertiary", "minor"),
        along: true,
        minzoom: 12,
      }),
      label("lake", "water_name", 14, { color: c.waterText }),
      label("district", "place", byZoom(10, 13, 14, 18), {
        filter: oneOf("suburb", "quarter", "neighbourhood", "village"),
      }),
      label("town", "place", byZoom(8, 16, 13, 24), { filter: oneOf("city", "town") }),
    ],
  };
}
