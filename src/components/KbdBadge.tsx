"use client";

import React from "react";

interface KbdBadgeProps {
  keys: string[];
}

/**
 * Displays keyboard shortcut keycaps in a calm Blue & White pill style.
 */
export function KbdBadge({ keys }: KbdBadgeProps) {
  if (keys.length === 0) return null;

  return (
    <span className="inline-flex items-center gap-0.5 font-mono text-[10.5px]">
      {keys.map((key, idx) => (
        <React.Fragment key={`${key}-${idx}`}>
          {idx > 0 && <span className="text-slate-400">+</span>}
          <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-medium text-slate-600 shadow-[0_1px_0_rgba(15,23,42,0.06)]">
            {key}
          </kbd>
        </React.Fragment>
      ))}
    </span>
  );
}
