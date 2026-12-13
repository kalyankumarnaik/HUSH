"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  Link2,
  Sparkles,
  X,
} from "lucide-react";
import { ReadDotsBadge } from "@/components/ReadDotsBadge";
import { useHush } from "@/context/HushContext";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { buildHushDigest } from "@/lib/digest";
import { formatShortTime } from "@/lib/formatters";
import type { Conversation, Message } from "@/types/hush";

interface HushDigestModalProps {
  open: boolean;
  conversation: Conversation;
  messages: Message[];
  onClose: () => void;
}

export function HushDigestModal({
  open,
  conversation,
  messages,
  onClose,
}: HushDigestModalProps) {
  const { state, markConversationRead, toggleTaskItem, toggleDigestActionItem } =
    useHush();
  const [copied, setCopied] = useState(false);

  useEscapeKey(open, onClose);

  const digest = useMemo(
    () => buildHushDigest(conversation, messages, state.participants),
    [conversation, messages, state.participants]
  );

  const handleCopyDigest = async () => {
    const lines: string[] = [
      `# Hush Digest — ${conversation.title}`,
      "",
      "## Decisions Made",
      ...(digest.decisions.length > 0
        ? digest.decisions.map((d) => `- ${d.text} (${d.authorName})`)
        : ["- None"]),
      "",
      "## Action Items",
      ...(digest.actionItems.length > 0
        ? digest.actionItems.map(
            (item) => `- [${item.completed ? "x" : " "}] ${item.text} (Owner: ${item.owner})`
          )
        : ["- None"]),
      "",
      "## Shared Links",
      ...(digest.sharedLinks.length > 0
        ? digest.sharedLinks.map((lnk) => `- [${lnk.title}](${lnk.url})`)
        : ["- None"]),
    ];
    try {
      await navigator.clipboard?.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleMarkRead = () => {
    markConversationRead(conversation.id);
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
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <Sparkles className="h-[18px] w-[18px]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[15.5px] font-semibold text-slate-900">
                      Hush Digest
                    </h2>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                      {digest.unreadCount > 0
                        ? `${digest.unreadCount} unread`
                        : "Recent 15 messages"}
                    </span>
                  </div>
                  <p className="text-[12px] text-slate-500">
                    Quick catch-up for {conversation.title}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 3 Structured Digest Sections */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-[12px] font-semibold uppercase tracking-wide text-indigo-700">
                    Decisions Made
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    {digest.decisions.length}
                  </span>
                </div>
                {digest.decisions.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-3 text-[12.5px] text-slate-500">
                    No explicit decisions in this batch.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {digest.decisions.map((dec) => (
                      <div
                        key={dec.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                      >
                        <p className="text-[13px] font-medium text-slate-900">
                          {dec.text}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {dec.authorName} • {formatShortTime(dec.timestamp)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-[12px] font-semibold uppercase tracking-wide text-blue-700">
                    Action Items
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    {digest.actionItems.length}
                  </span>
                </div>
                {digest.actionItems.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-3 text-[12.5px] text-slate-500">
                    No action items found.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {digest.actionItems.map((item) => {
                      const isCardItem = item.source === "task_card";
                      const rawItemId = isCardItem
                        ? item.id.replace(`task-${item.messageId}-`, "")
                        : "";
                      const isCompleted = isCardItem
                        ? item.completed
                        : (state.completedDigestActionIds ?? []).includes(item.id);
                      return (
                        <div
                          key={item.id}
                          className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              if (isCardItem) {
                                toggleTaskItem(
                                  conversation.id,
                                  item.messageId,
                                  rawItemId
                                );
                              } else {
                                toggleDigestActionItem(item.id);
                              }
                            }}
                            title={isCompleted ? "Mark incomplete" : "Mark done"}
                            className="mt-0.5 shrink-0"
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="h-4 w-4 text-blue-600" />
                            ) : (
                              <Circle className="h-4 w-4 text-slate-400 hover:text-blue-600" />
                            )}
                          </button>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-[13px] ${
                                isCompleted
                                  ? "text-slate-400 line-through"
                                  : "text-slate-900"
                              }`}
                            >
                              {item.text}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              Owner: {item.owner}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-[12px] font-semibold uppercase tracking-wide text-amber-700">
                    Shared Links
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    {digest.sharedLinks.length}
                  </span>
                </div>
                {digest.sharedLinks.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-3 text-[12.5px] text-slate-500">
                    No links shared in this batch.
                  </p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {digest.sharedLinks.map((lnk) => (
                      <a
                        key={lnk.id}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 hover:border-blue-300"
                      >
                        <Link2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="truncate text-[12.5px] font-medium text-slate-900">
                              {lnk.title}
                            </p>
                            <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" />
                          </div>
                          <p className="truncate text-[11px] text-slate-500">
                            {lnk.domain} • {lnk.sharedBy}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">
              <button
                type="button"
                onClick={handleCopyDigest}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 hover:text-blue-700"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Copied Markdown</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Digest</span>
                  </>
                )}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-[12.5px] font-medium text-slate-700 hover:bg-slate-100"
                >
                  Close
                </button>
                {digest.unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkRead}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-blue-700"
                  >
                    <span className="flex items-center rounded-full bg-white/95 px-1.5 py-1">
                      <ReadDotsBadge isRead={false} size="sm" />
                    </span>
                    <span>Mark All Read</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
