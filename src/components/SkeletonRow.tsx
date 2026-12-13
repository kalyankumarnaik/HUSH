"use client";

import React from "react";

interface SkeletonRowProps {
  compact?: boolean;
}

export function SkeletonRow({ compact = false }: SkeletonRowProps) {
  return (
    <div className="flex animate-pulse items-center gap-3 rounded-xl px-3 py-2.5">
      <div className="h-9 w-9 shrink-0 rounded-full bg-blue-100" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-2/5 rounded bg-slate-200" />
        {!compact && <div className="h-2.5 w-3/4 rounded bg-slate-100" />}
      </div>
    </div>
  );
}
