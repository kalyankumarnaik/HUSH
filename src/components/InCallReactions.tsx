"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Hand } from "lucide-react";

export interface FloatingReaction {
  id: string;
  emoji: string;
  senderName: string;
}

interface InCallReactionsProps {
  reactions: FloatingReaction[];
  handRaised: boolean;
  onToggleHand: () => void;
  onSendReaction: (emoji: string) => void;
}

const EMOJIS = ["👍", "❤️", "👏", "🔥", "🎉"];

export function InCallReactions({
  reactions,
  handRaised,
  onToggleHand,
  onSendReaction,
}: InCallReactionsProps) {
  return (
    <>
      {/* Floating Reaction Stream */}
      <div className="pointer-events-none fixed bottom-28 right-8 z-40 flex flex-col items-end gap-2">
        <AnimatePresence>
          {reactions.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -24, scale: 0.9 }}
              transition={{ duration: 0.28 }}
              className="flex items-center gap-1.5 rounded-full border border-blue-100 bg-white/95 px-3 py-1.5 text-sm shadow-lg backdrop-blur-sm"
            >
              <span>{item.emoji}</span>
              <span className="text-[11.5px] font-medium text-slate-700">
                {item.senderName}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Reaction & Raise Hand Bar */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 border-t border-blue-50 bg-white px-4 py-2">
        <button
          type="button"
          onClick={onToggleHand}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold transition-colors ${
            handRaised
              ? "border-amber-300 bg-amber-50 text-amber-800"
              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700"
          }`}
        >
          <Hand className="h-3.5 w-3.5" />
          <span>{handRaised ? "Lower Hand" : "Raise Hand"}</span>
        </button>

        <span className="mx-1 h-4 w-px bg-slate-200" />

        {EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => onSendReaction(emoji)}
            title={`React ${emoji}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-sm transition-transform hover:scale-110 hover:border-blue-200 hover:bg-blue-50"
          >
            {emoji}
          </button>
        ))}
      </div>
    </>
  );
}
