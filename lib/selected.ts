"use client";

import { useSyncExternalStore } from "react";

// The one place that knows which hospital is open on the map: the address, ?h=perh.
// The first hospital adds one step to the history and the next ones replace it,
// so "back" closes the panel instead of walking through every hospital.

const read = () => new URLSearchParams(window.location.search).get("h");
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  // Also a tap on the "Map" tab, which the router turns into a new address without a page change.
  const { navigation } = window as { navigation?: EventTarget };
  navigation?.addEventListener("currententrychange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
    navigation?.removeEventListener("currententrychange", listener);
  };
}

export function useSelectedHospitalId(): string | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function selectHospital(id: string): void {
  const open = read();
  if (open === id) return;
  const address = `${window.location.pathname}?h=${id}`;
  if (open) window.history.replaceState({ ownStep: window.history.state?.ownStep }, "", address);
  else window.history.pushState({ ownStep: true }, "", address);
  tell();
}

export function closeHospital(): void {
  if (!read()) return;
  if (window.history.state?.ownStep) return window.history.back();
  // Opened by a link straight to a hospital: there is no step of ours to go back to.
  window.history.replaceState(null, "", window.location.pathname);
  tell();
}
