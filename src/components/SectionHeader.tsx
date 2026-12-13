"use client";

import React from "react";

interface SectionHeaderProps {
  title: string;
  count?: number;
  subtitle?: string;
}

export function SectionHeader({ title, count, subtitle }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div>
        <h3 className="text-[11.5px] font-semibold uppercase tracking-wide text-blue-700">
          {title}
        </h3>
        {subtitle && <p className="text-[11px] text-slate-500">{subtitle}</p>}
      </div>
      {typeof count === "number" && (
        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
          {count}
        </span>
      )}
    </div>
  );
}
