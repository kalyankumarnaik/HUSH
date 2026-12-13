"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";

interface VerifiedCheckPillProps {
  verified: boolean;
}

export function VerifiedCheckPill({ verified }: VerifiedCheckPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
        verified
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-slate-200 bg-slate-50 text-slate-600"
      }`}
    >
      <ShieldCheck className="h-3 w-3" />
      <span>{verified ? "Safety verified" : "Unverified"}</span>
    </span>
  );
}
