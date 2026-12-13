"use client";

import React from "react";

interface ModalBackdropProps {
  onClose: () => void;
}

export function ModalBackdrop({ onClose }: ModalBackdropProps) {
  return (
    <div
      aria-hidden="true"
      onClick={onClose}
      className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm"
    />
  );
}
