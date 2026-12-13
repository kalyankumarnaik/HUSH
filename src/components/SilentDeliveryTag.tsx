"use client";

import React from "react";
import { BellOff } from "lucide-react";

interface SilentDeliveryTagProps {
  compact?: boolean;
}

export function SilentDeliveryTag({ compact = false }: SilentDeliveryTagProps) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10.5px] font-medium text-amber-700">
      <BellOff className="h-3 w-3" />
      {!compact && <span>Delivered silently</span>}
    </span>
  );
}
