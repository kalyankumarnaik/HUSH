"use client";

import { useEffect, useState } from "react";

/**
 * Returns a debounced copy of `value` that updates only after `delayMs`
 * milliseconds without changes. Useful for calm search inputs and filtering.
 */
export function useDebounce<T>(value: T, delayMs = 200): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, Math.max(0, delayMs));

    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
