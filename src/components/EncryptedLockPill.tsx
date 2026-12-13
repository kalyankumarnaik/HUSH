"use client";

import React from "react";
import { Lock } from "lucide-react";

interface EncryptedLockPillProps {
  verified?: boolean;
  label?: string;
}

export function EncryptedLockPill({
  verified = true,
  label = "End-to-End Encrypted",
}: EncryptedLockPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
        verified
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-blue-200 bg-blue-50 text-blue-700"
      }`}
    >
      <Lock className="h-3 w-3" />
      <span>{label}</span>
    </span>
  );
}
