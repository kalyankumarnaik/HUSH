"use client";

import React from "react";

interface DividerWithLabelProps {
  label: string;
}

export function DividerWithLabel({ label }: DividerWithLabelProps) {
  return (
    <div className="my-3 flex items-center gap-3" role="separator">
      <div className="h-px flex-1 bg-blue-100" />
      <span className="rounded-full border border-blue-100 bg-white px-3 py-0.5 text-[11px] font-medium text-slate-500 shadow-sm">
        {label}
      </span>
      <div className="h-px flex-1 bg-blue-100" />
    </div>
  );
}
