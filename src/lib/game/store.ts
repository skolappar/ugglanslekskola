import { useSyncExternalStore } from "react";
import { defaultProgress, parseProgress, type Progress } from "./progress";

const KEY = "ugglans-lekskola-v1";
const SERVER_SNAPSHOT = defaultProgress();
const listeners = new Set<() => void>();
let cache: Progress | null = null;

function read(): Progress {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  if (!cache) {
    try {
      cache = parseProgress(window.localStorage.getItem(KEY));
    } catch {
      cache = defaultProgress();
    }
  }
  return cache;
}

export function getProgress(): Progress {
  return read();
}

export function setProgress(next: Progress) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or full storage: keep progress in memory for this visit.
  }
  listeners.forEach((l) => l());
}

export function resetProgress() {
  setProgress({ ...defaultProgress(), sound: read().sound });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Progress lives only on this device; the server render always sees the empty default. */
export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, read, () => SERVER_SNAPSHOT);
}
