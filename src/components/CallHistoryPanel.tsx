"use client";

import React, { useMemo, useState } from "react";
import {
  Phone,
  PhoneIncoming,
  PhoneMissed,
  Search,
  Users,
  Video,
} from "lucide-react";
import { formatShortTime } from "@/lib/formatters";
import type { CallRecord } from "@/types/hush";

interface CallHistoryPanelProps {
  callHistory: CallRecord[];
  onRedial: (opts: {
    kind: "voice" | "video" | "group";
    title: string;
    conversationId?: string;
    participantIds: string[];
  }) => void;
}

type HistoryFilter = "all" | "voice" | "video" | "group" | "missed";

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CallHistoryPanel({
  callHistory,
  onRedial,
}: CallHistoryPanelProps) {
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const [query, setQuery] = useState("");

  const stats = useMemo(() => {
    const missed = callHistory.filter((c) => c.status === "missed").length;
    const totalSecs = callHistory.reduce((sum, c) => sum + c.durationSeconds, 0);
    const mins = Math.round(totalSecs / 60);
    return { total: callHistory.length, missed, talkMins: mins };
  }, [callHistory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return callHistory.filter((c) => {
      if (filter === "missed" && c.status !== "missed") return false;
      if (filter !== "all" && filter !== "missed" && c.kind !== filter) {
        return false;
      }
      if (q && !c.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [callHistory, filter, query]);

  return (
    <div className="rounded-3xl border border-blue-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-[13.5px] font-bold text-slate-900">Recent Calls</h3>
        <span className="text-[11px] font-medium text-slate-500">
          {stats.talkMins}m total talk
        </span>
      </div>

      {/* Mini Summary */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-blue-50/70 px-2.5 py-2 text-center">
          <p className="font-mono text-sm font-bold text-blue-700">{stats.total}</p>
          <p className="text-[10.5px] text-slate-500">Calls</p>
        </div>
        <div className="rounded-xl bg-rose-50/70 px-2.5 py-2 text-center">
          <p className="font-mono text-sm font-bold text-rose-600">{stats.missed}</p>
          <p className="text-[10.5px] text-slate-500">Missed</p>
        </div>
        <div className="rounded-xl bg-slate-100 px-2.5 py-2 text-center">
          <p className="font-mono text-sm font-bold text-slate-800">
            {stats.talkMins}m
          </p>
          <p className="text-[10.5px] text-slate-500">Duration</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search call log..."
          className="h-8 w-full rounded-xl bg-slate-100 pl-8 pr-3 text-[12px] text-slate-800 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        />
      </div>

      {/* Filter Pills */}
      <div className="mt-2.5 flex flex-wrap gap-1">
        {(
          [
            { id: "all", label: "All" },
            { id: "voice", label: "Voice" },
            { id: "video", label: "Video" },
            { id: "group", label: "Group" },
            { id: "missed", label: "Missed" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
              filter === tab.id
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Call List */}
      <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-0.5">
        {filtered.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-3 text-center text-[12px] text-slate-500">
            No calls match this filter.
          </p>
        ) : (
          filtered.map((call) => (
            <div
              key={call.id}
              className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50/70 p-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    call.status === "missed"
                      ? "bg-rose-100 text-rose-600"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {call.status === "missed" ? (
                    <PhoneMissed className="h-3.5 w-3.5" />
                  ) : call.kind === "group" ? (
                    <Users className="h-3.5 w-3.5" />
                  ) : call.kind === "video" ? (
                    <Video className="h-3.5 w-3.5" />
                  ) : (
                    <PhoneIncoming className="h-3.5 w-3.5" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-semibold text-slate-900">
                    {call.title}
                  </p>
                  <p className="text-[10.5px] text-slate-500">
                    {call.kind.toUpperCase()} •{" "}
                    {call.status === "missed"
                      ? "Missed"
                      : formatDuration(call.durationSeconds)}{" "}
                    • {formatShortTime(call.startedAt)}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    onRedial({
                      kind: call.participantIds.length > 1 ? "group" : "voice",
                      title: call.title,
                      conversationId: call.conversationId,
                      participantIds: call.participantIds,
                    })
                  }
                  title="Voice redial"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-blue-200 bg-white text-blue-600 hover:bg-blue-50"
                >
                  <Phone className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRedial({
                      kind: call.participantIds.length > 1 ? "group" : "video",
                      title: call.title,
                      conversationId: call.conversationId,
                      participantIds: call.participantIds,
                    })
                  }
                  title="Video redial"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700"
                >
                  <Video className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
