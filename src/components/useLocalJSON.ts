"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const EVENT = "timaci-local-json";

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * JSON value kept in this browser's localStorage (demo data and per-browser conveniences
 * only). Renders `fallback` on the server and until the browser value is read, so there is
 * no hydration mismatch.
 */
export function useLocalJSON<T>(key: string, fallback: T): [T, (next: T) => void] {
  const subscribe = useCallback(
    (cb: () => void) => {
      const on = (e: Event) => {
        if (!(e instanceof CustomEvent) || e.detail === key) cb();
      };
      window.addEventListener(EVENT, on);
      window.addEventListener("storage", cb);
      return () => {
        window.removeEventListener(EVENT, on);
        window.removeEventListener("storage", cb);
      };
    },
    [key],
  );
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null);
  const value = useMemo(() => {
    if (raw == null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
    // fallback is a stable constant at call sites
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);
  const set = useCallback(
    (next: T) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* storage blocked */
      }
      window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
    },
    [key],
  );
  return [value, set];
}

/** Removes a stored value (e.g. "Reset demo"). */
export function clearLocalJSON(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}
