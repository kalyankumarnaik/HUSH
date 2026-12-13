"use client";

import React from "react";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  label?: string;
}

const SIZE_CLASSES = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-9 w-9 border-[3px]",
};

export function LoadingSpinner({ size = "md", label = "Loading" }: LoadingSpinnerProps) {
  return (
    <span className="inline-flex items-center gap-2" role="status" aria-label={label}>
      <span
        className={`animate-spin rounded-full border-blue-200 border-t-blue-600 ${SIZE_CLASSES[size]}`}
      />
    </span>
  );
}
