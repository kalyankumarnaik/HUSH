"use client";

import React from "react";

export type AlertBannerTone = "info" | "success" | "warning" | "error";

interface AlertBannerProps {
  tone?: AlertBannerTone;
  title?: string;
  message: string;
}

const TONE_MAP: Record<AlertBannerTone, string> = {
  info: "border-blue-200 bg-blue-50 text-blue-900",
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  error: "border-red-200 bg-red-50 text-red-900",
};

export function AlertBanner({ tone = "info", title, message }: AlertBannerProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl border px-3.5 py-2.5 text-[12.5px] ${TONE_MAP[tone]}`}
    >
      {title && <p className="font-semibold">{title}</p>}
      <p className={title ? "mt-0.5 opacity-90" : ""}>{message}</p>
    </div>
  );
}
