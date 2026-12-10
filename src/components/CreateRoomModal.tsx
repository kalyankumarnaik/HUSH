"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, ShieldAlert, Timer, X } from "lucide-react";
import { useHush } from "@/context/HushContext";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import type { RoomDuration } from "@/types/hush";

interface CreateRoomModalProps {
  open: boolean;
  onClose: () => void;
}

const DURATIONS: Array<{ value: RoomDuration; label: string; desc: string }> = [
  { value: "1 hour", label: "1 hour", desc: "Quick sprint or sensitive handoff" },
  { value: "24 hours", label: "24 hours", desc: "Day-trip or release sync" },
  { value: "7 days", label: "7 days", desc: "Short-term group planning" },
];

export function CreateRoomModal({ open, onClose }: CreateRoomModalProps) {
  const { state, createHushRoom } = useHush();
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [duration, setDuration] = useState<RoomDuration>("24 hours");
  const [selectedPeers, setSelectedPeers] = useState<string[]>([
    "user-elena",
    "user-priya",
  ]);

  useEscapeKey(open, onClose);

  const peers = Object.values(state.participants).filter(
    (p) => p.id !== state.currentUserId
  );

  const togglePeer = (id: string) => {
    setSelectedPeers((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createHushRoom({
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      duration,
      participantIds: selectedPeers,
    });
    setTitle("");
    setSubtitle("");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                  <Flame className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    New Hush Room
                  </h2>
                  <p className="text-[12px] text-slate-500">
                    Temporary chat that auto-wipes when time runs out
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-slate-700">
                  Room Name
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Weekend Trip or Sprint Sync"
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-slate-700">
                  Topic (optional)
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Short description"
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-slate-700">
                  Auto-Wipe Timer
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {DURATIONS.map((d) => {
                    const active = duration === d.value;
                    return (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => setDuration(d.value)}
                        className={`rounded-xl border p-2.5 text-left transition-all ${
                          active
                            ? "border-amber-400 bg-amber-50"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <Timer
                            className={`h-3.5 w-3.5 ${
                              active ? "text-amber-700" : "text-slate-400"
                            }`}
                          />
                          <span className="text-[12.5px] font-semibold text-slate-900">
                            {d.label}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-slate-500">
                          {d.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-slate-700">
                  Participants
                </label>
                <div className="flex flex-wrap gap-2">
                  {peers.map((peer) => {
                    const active = selectedPeers.includes(peer.id);
                    return (
                      <button
                        key={peer.id}
                        type="button"
                        onClick={() => togglePeer(peer.id)}
                        className={`flex items-center gap-2 rounded-full border px-3 py-1 text-[12px] transition-colors ${
                          active
                            ? "border-blue-500 bg-blue-50 font-medium text-blue-800"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className="flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white"
                          style={{ backgroundColor: peer.avatarColor }}
                        >
                          {peer.avatarInitials[0]}
                        </span>
                        <span>{peer.name.split(" ")[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[12px] text-amber-900">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <p>
                  When the countdown reaches <code className="font-mono">00:00</code>, all
                  messages and local keys in this room wipe automatically.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-blue-700"
                >
                  Create Room
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
