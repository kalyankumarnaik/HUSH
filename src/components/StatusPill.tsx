"use client";

import React from "react";

export type StatusPillTone = "blue" | "emerald" | "amber" | "slate" | "red";

interface StatusPillProps {
  label: string;
  tone?: StatusPillTone;
  dot?: boolean;
}

const TONE_CLASSES: Record<StatusPillTone, string> = {
  blue: "bg-blue-50 text-blue-700 border-blue-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  red: "bg-red-50 text-red-700 border-red-200",
};

const DOT_CLASSES: Record<StatusPillTone, string> = {
  blue: "bg-blue-600",
  emerald: "bg-emerald-600",
  amber: "bg-amber-500",
  slate: "bg-slate-500",
  red: "bg-red-600",
};

export function StatusPill({ label, tone = "blue", dot = false }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${TONE_CLASSES[tone]}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`} />}
      <span>{label}</span>
    </span>
  );
}
