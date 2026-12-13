"use client";

import { useEffect, useRef } from "react";

/**
 * Automatically focuses the attached element when `active` becomes true.
 */
export function useAutoFocus<T extends HTMLElement>(active = true) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    if (!active) return;
    const frame = window.requestAnimationFrame(() => {
      ref.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [active]);

  return ref;
}
