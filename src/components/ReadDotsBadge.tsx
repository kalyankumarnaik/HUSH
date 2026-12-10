"use client";

import React from "react";

interface ReadDotsBadgeProps {
  isRead: boolean;
  size?: "sm" | "md";
}

/**
 * Two-dot (red + green) read-status indicator:
 * - When read: green dot turns dark & bright, red dot dims.
 * - When unread / not read: red dot turns bright, green dot dims.
 */
export function ReadDotsBadge({ isRead, size = "sm" }: ReadDotsBadgeProps) {
  const dotSize = size === "md" ? "h-2.5 w-2.5" : "h-2 w-2";

  return (
    <span className="inline-flex items-center gap-1" aria-hidden="true">
      <span
        className={`${dotSize} rounded-full transition-all duration-200 ${
          isRead
            ? "bg-red-200/60 opacity-45"
            : "bg-red-500 ring-2 ring-red-300 shadow-[0_0_8px_rgba(239,68,68,0.95)]"
        }`}
      />
      <span
        className={`${dotSize} rounded-full transition-all duration-200 ${
          isRead
            ? "bg-green-700 ring-2 ring-green-400 shadow-[0_0_9px_rgba(34,197,94,0.95)]"
            : "bg-green-200/60 opacity-45"
        }`}
      />
    </span>
  );
}
