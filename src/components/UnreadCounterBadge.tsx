"use client";

import React from "react";

interface UnreadCounterBadgeProps {
  count: number;
}

export function UnreadCounterBadge({ count }: UnreadCounterBadgeProps) {
  if (!Number.isFinite(count) || count <= 0) return null;
  const label = count > 99 ? "99+" : String(Math.floor(count));

  return (
    <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1.5 py-0.5 text-[10.5px] font-semibold text-white">
      {label}
    </span>
  );
}
