"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { AuthScreen } from "@/components/AuthScreen";
import { CallsView } from "@/components/CallsView";
import { useHush } from "@/context/HushContext";

function CallsPageContent() {
  const { sessionUser, authReady } = useHush();
  const searchParams = useSearchParams();

  if (!authReady) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#F0F5FF] text-slate-600">
        <img
          src="/hush-icon.png"
          alt="Hush Logo"
          className="mb-3 h-14 w-14 rounded-2xl object-cover shadow-md"
        />
        <p className="text-sm font-medium">Loading Calls…</p>
      </div>
    );
  }

  if (!sessionUser) {
    return <AuthScreen />;
  }

  const rawMode = searchParams.get("mode");
  const initialMode =
    rawMode === "voice" || rawMode === "video" || rawMode === "group"
      ? rawMode
      : undefined;
  const initialConversationId = searchParams.get("conv") ?? undefined;
  const autoStart = searchParams.get("autostart") === "1";

  return (
    <CallsView
      initialMode={initialMode}
      initialConversationId={initialConversationId}
      autoStart={autoStart}
    />
  );
}

export default function CallsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#F0F5FF] text-sm text-slate-500">
          Loading Calls…
        </div>
      }
    >
      <CallsPageContent />
    </Suspense>
  );
}
