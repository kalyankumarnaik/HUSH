"use client";

import { useEffect, useRef } from "react";

/**
 * Returns the previous render's value of `value`.
 */
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined);

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref.current;
}
