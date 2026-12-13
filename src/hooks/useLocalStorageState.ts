"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * SSR-safe React state synchronized with window.localStorage.
 * Gracefully falls back when JSON parsing fails or storage is restricted.
 */
export function useLocalStorageState<T>(
  key: string,
  initialValue: T
): [T, (next: T | ((prev: T) => T)) => void, () => void] {
  const [value, setValue] = useState<T>(initialValue);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        setValue(JSON.parse(raw) as T);
      }
    } catch {
      // Ignore malformed stored payloads or restricted storage access
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== key) return;
      if (event.newValue === null) {
        setValue(initialValue);
        return;
      }
      try {
        setValue(JSON.parse(event.newValue) as T);
      } catch {
        // Ignore non-JSON values written externally
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [initialValue, key]);

  const updateValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // Quota exceeded or private browsing mode
        }
        return resolved;
      });
    },
    [key]
  );

  const resetValue = useCallback(() => {
    setValue(initialValue);
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage removal errors
    }
  }, [initialValue, key]);

  return [value, updateValue, resetValue];
}
