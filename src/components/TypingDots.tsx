"use client";

import React from "react";

interface TypingDotsProps {
  label?: string;
}

export function TypingDots({ label = "Typing" }: TypingDotsProps) {
  return (
    <span className="inline-flex items-center gap-1" role="status" aria-label={label}>
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:0ms]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:150ms]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:300ms]" />
    </span>
  );
}
