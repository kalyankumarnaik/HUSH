"use client";

import React from "react";
import { Timer } from "lucide-react";

interface CountdownBadgeProps {
  label: string;
  urgent?: boolean;
  expired?: boolean;
}

export function CountdownBadge({
  label,
  urgent = false,
  expired = false,
}: CountdownBadgeProps) {
  const tone = expired
    ? "border-slate-200 bg-slate-100 text-slate-500"
    : urgent
      ? "border-amber-200 bg-amber-50 text-amber-800"
      : "border-blue-200 bg-blue-50 text-blue-700";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${tone}`}
    >
      <Timer className="h-3 w-3" />
      <span>{expired ? "Expired" : label}</span>
    </span>
  );
}
