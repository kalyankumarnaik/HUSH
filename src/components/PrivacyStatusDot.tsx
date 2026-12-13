"use client";

import React from "react";
import type { FocusMode } from "@/types/hush";

interface PrivacyStatusDotProps {
  mode: FocusMode;
  showLabel?: boolean;
}

const MODE_META: Record<FocusMode, { label: string; dotClass: string; textClass: string }> = {
  active: {
    label: "Active",
    dotClass: "bg-emerald-500",
    textClass: "text-emerald-700",
  },
  quiet_hours: {
    label: "Quiet Hours",
    dotClass: "bg-amber-400",
    textClass: "text-amber-700",
  },
  stealth: {
    label: "Stealth",
    dotClass: "bg-blue-600",
    textClass: "text-blue-700",
  },
};

export function PrivacyStatusDot({ mode, showLabel = true }: PrivacyStatusDotProps) {
  const meta = MODE_META[mode];

  return (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium">
      <span
        className={`h-2 w-2 rounded-full ${meta.dotClass}`}
        aria-hidden="true"
      />
      {showLabel && <span className={meta.textClass}>{meta.label}</span>}
    </span>
  );
}
