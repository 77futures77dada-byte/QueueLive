"use client";

import { useSyncExternalStore } from "react";
import { createStore } from "./live";

/** How long the map may take before the person gets the list and a "try again" button. */
export const MAP_PATIENCE_MS = 6000;

interface MapScreen {
  phase: "loading" | "ready" | "failed";
  /** Grows with every "try again" and starts the map from the beginning. */
  attempt: number;
}

const START: MapScreen = { phase: "loading", attempt: 0 };
const screen = createStore(START);

export const setMapPhase = (phase: MapScreen["phase"]) => screen.set({ ...screen.get(), phase });
/** Too late for a map that is already there. */
export const giveUpOnMap = () => {
  if (screen.get().phase === "loading") setMapPhase("failed");
};
export const retryMap = () => screen.set({ phase: "loading", attempt: screen.get().attempt + 1 });

export function useMapScreen(): MapScreen {
  return useSyncExternalStore(screen.subscribe, screen.get, () => START);
}
