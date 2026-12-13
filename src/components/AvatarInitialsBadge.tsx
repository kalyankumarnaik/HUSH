"use client";

import React from "react";

interface AvatarInitialsBadgeProps {
  initials: string;
  color?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP = {
  sm: "h-7 w-7 text-[11px]",
  md: "h-9 w-9 text-[12.5px]",
  lg: "h-12 w-12 text-[15px]",
};

export function AvatarInitialsBadge({
  initials,
  color = "#2563EB",
  size = "md",
}: AvatarInitialsBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white ${SIZE_MAP[size]}`}
      style={{ backgroundColor: color }}
    >
      {initials.slice(0, 2).toUpperCase()}
    </span>
  );
}
