"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  Check,
  CheckCircle2,
  Circle,
  Plus,
  Receipt,
  CheckSquare,
} from "lucide-react";
import type {
  InlineMicroApp,
  Participant,
  PollMicroApp,
  SplitMicroApp,
  TaskMicroApp,
} from "@/types/hush";

interface InlineMicroCardsProps {
  microApp: InlineMicroApp;
  conversationId: string;
  messageId: string;
  currentUserId: string;
  participants: Record<string, Participant>;
  onVotePoll: (conversationId: string, messageId: string, optionId: string) => void;
  onToggleSplit: (
    conversationId: string,
    messageId: string,
    participantId: string
  ) => void;
  onToggleTask: (conversationId: string, messageId: string, itemId: string) => void;
  onAddTaskItem: (conversationId: string, messageId: string, text: string) => void;
}

export function InlineMicroCards({
  microApp,
  conversationId,
  messageId,
  currentUserId,
  participants,
  onVotePoll,
  onToggleSplit,
  onToggleTask,
  onAddTaskItem,
}: InlineMicroCardsProps) {
  if (microApp.kind === "poll") {
    return (
      <PollCard
        poll={microApp}
        currentUserId={currentUserId}
        participants={participants}
        onVote={(optionId) => onVotePoll(conversationId, messageId, optionId)}
      />
    );
  }

  if (microApp.kind === "split") {
    return (
      <SplitCard
        split={microApp}
        currentUserId={currentUserId}
        participants={participants}
        onToggleSettled={(participantId) =>
          onToggleSplit(conversationId, messageId, participantId)
        }
      />
    );
  }

  return (
    <TaskCard
      task={microApp}
      participants={participants}
      onToggleItem={(itemId) => onToggleTask(conversationId, messageId, itemId)}
      onAddItem={(text) => onAddTaskItem(conversationId, messageId, text)}
    />
  );
}

function PollCard({
  poll,
  currentUserId,
  participants,
  onVote,
}: {
  poll: PollMicroApp;
  currentUserId: string;
  participants: Record<string, Participant>;
  onVote: (optionId: string) => void;
}) {
  const totalVotes = poll.options.reduce((sum, o) => sum + o.voterIds.length, 0);

  return (
    <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50/90 p-3">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-blue-700">
          <BarChart3 className="h-3.5 w-3.5" />
          <span>Poll</span>
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          {totalVotes} {totalVotes === 1 ? "vote" : "votes"}
        </span>
      </div>

      <p className="mb-2.5 text-[13.5px] font-semibold text-slate-900">
        {poll.question}
      </p>

      <div className="space-y-1.5">
        {poll.options.map((opt) => {
          const pct =
            totalVotes > 0 ? Math.round((opt.voterIds.length / totalVotes) * 100) : 0;
          const votedByMe = opt.voterIds.includes(currentUserId);
          const voterNames = opt.voterIds
            .map((id) => participants[id]?.name.split(" ")[0] ?? id)
            .join(", ");

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onVote(opt.id)}
              className={`group relative w-full overflow-hidden rounded-lg border text-left transition-colors ${
                votedByMe
                  ? "border-blue-500/60 bg-white"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <motion.div
                initial={false}
                animate={{ width: `${pct}%` }}
                transition={{ type: "spring", stiffness: 320, damping: 32 }}
                className={`absolute inset-y-0 left-0 ${
                  votedByMe ? "bg-blue-100/80" : "bg-slate-100"
                }`}
              />
              <div className="relative flex items-center justify-between gap-3 px-3 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      votedByMe
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-300 text-transparent group-hover:border-slate-400"
                    }`}
                  >
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  <span className="truncate text-[13px] font-medium text-slate-800">
                    {opt.label}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-[11px] font-medium text-slate-600">
                  {pct}%
                </span>
              </div>
              {opt.voterIds.length > 0 && (
                <div className="relative px-3 pb-1.5 pl-9 text-[11px] text-slate-500">
                  {voterNames}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SplitCard({
  split,
  currentUserId,
  participants,
  onToggleSettled,
}: {
  split: SplitMicroApp;
  currentUserId: string;
  participants: Record<string, Participant>;
  onToggleSettled: (participantId: string) => void;
}) {
  const paidBy = participants[split.paidById]?.name ?? "Someone";
  const settledCount = split.splits.filter((s) => s.settled).length;
  const allSettled = settledCount === split.splits.length && split.splits.length > 0;

  return (
    <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50/90 p-3">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-blue-700">
          <Receipt className="h-3.5 w-3.5" />
          <span>Split Expense</span>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-medium ${
            allSettled
              ? "bg-blue-100 text-blue-700"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {settledCount}/{split.splits.length} settled
        </span>
      </div>

      <div className="mb-2.5 flex items-baseline justify-between gap-3">
        <div>
          <p className="text-[13.5px] font-semibold text-slate-900">
            {split.description}
          </p>
          <p className="text-[11.5px] text-slate-500">Paid by {paidBy}</p>
        </div>
        <div className="font-mono text-base font-bold text-slate-900">
          {split.currency}
          {split.totalAmount.toFixed(2)}
        </div>
      </div>

      <div className="space-y-1.5">
        {split.splits.map((entry) => {
          const member = participants[entry.participantId];
          const isMe = entry.participantId === currentUserId;

          return (
            <div
              key={entry.participantId}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                  style={{ backgroundColor: member?.avatarColor ?? "#2563EB" }}
                >
                  {member?.avatarInitials ?? "??"}
                </span>
                <span className="text-[12.5px] font-medium text-slate-800">
                  {member?.name ?? entry.participantId}
                  {isMe && (
                    <span className="ml-1 text-[11px] text-blue-700">(You)</span>
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[12px] text-slate-700">
                  {split.currency}
                  {entry.amount.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleSettled(entry.participantId)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    entry.settled
                      ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {entry.settled ? "Settled ✓" : "Settle"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TaskCard({
  task,
  participants,
  onToggleItem,
  onAddItem,
}: {
  task: TaskMicroApp;
  participants: Record<string, Participant>;
  onToggleItem: (itemId: string) => void;
  onAddItem: (text: string) => void;
}) {
  const [newItemText, setNewItemText] = useState("");
  const doneCount = task.items.filter((i) => i.done).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    onAddItem(newItemText);
    setNewItemText("");
  };

  return (
    <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50/90 p-3">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-blue-700">
          <CheckSquare className="h-3.5 w-3.5" />
          <span>Checklist</span>
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          {doneCount}/{task.items.length} done
        </span>
      </div>

      <p className="mb-2 text-[13.5px] font-semibold text-slate-900">{task.title}</p>

      <div className="space-y-1.5">
        {task.items.map((item) => {
          const assignee = item.assigneeId
            ? participants[item.assigneeId]?.name.split(" ")[0]
            : undefined;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleItem(item.id)}
              className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left transition-colors hover:border-slate-300"
            >
              <div className="flex min-w-0 items-center gap-2">
                {item.done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-400" />
                )}
                <span
                  className={`truncate text-[13px] ${
                    item.done ? "text-slate-400 line-through" : "text-slate-800"
                  }`}
                >
                  {item.text}
                </span>
              </div>
              {assignee && (
                <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] text-slate-600">
                  {assignee}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleAdd} className="mt-2 flex items-center gap-1.5">
        <input
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          placeholder="Add item..."
          className="h-8 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[12px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
        <button
          type="submit"
          className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700 hover:bg-slate-100"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </form>
    </div>
  );
}
