"use client";

import { useSyncExternalStore } from "react";
import { createStore } from "./live";

/** How long the map may take before the person gets the list and a "try again" button. */
const MAP_PATIENCE_MS = 6000;

let pageJustOpened = true;
/** On a slow network the person has been waiting since the page opened, not since our code woke up. */
export function mapPatience(): number {
  const waited = pageJustOpened ? performance.now() : 0;
  pageJustOpened = false;
  return Math.max(0, MAP_PATIENCE_MS - waited);
}

interface MapScreen {
  phase: "loading" | "ready" | "failed";
  /** Grows with every "try again" and starts the map from the beginning. */
  attempt: number;
  full: boolean;
}

const START: MapScreen = { phase: "loading", attempt: 0, full: false };
const screen = createStore(START);
const change = (part: Partial<MapScreen>) => screen.set({ ...screen.get(), ...part });

export const setMapPhase = (phase: MapScreen["phase"]) => change({ phase });
export const setMapFull = (full: boolean) => change({ full });
/** Too late for a map that is already there. */
export const giveUpOnMap = () => {
  if (screen.get().phase === "loading") setMapPhase("failed");
};
export const retryMap = () => change({ phase: "loading", attempt: screen.get().attempt + 1 });

export function useMapScreen(): MapScreen {
  return useSyncExternalStore(screen.subscribe, screen.get, () => START);
}
