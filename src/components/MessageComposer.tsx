"use client";

import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  BellOff,
  CheckSquare,
  Clock,
  EyeOff,
  Mic,
  Paperclip,
  Plus,
  Receipt,
  Send,
  X,
} from "lucide-react";
import { VoiceRecorderBar } from "@/components/VoiceRecorderBar";
import { useHush } from "@/context/HushContext";
import { formatScheduledLabel } from "@/lib/formatters";
import type { Conversation, InlineMicroApp, MediaAttachment } from "@/types/hush";

interface MessageComposerProps {
  conversation: Conversation;
}

type BuilderMode = "poll" | "split" | "task" | null;

const COMMANDS = [
  {
    cmd: "/poll",
    mode: "poll" as const,
    title: "Poll",
    desc: "Ask the chat and vote live",
    icon: BarChart3,
    accent: "text-blue-700 bg-blue-50",
  },
  {
    cmd: "/split",
    mode: "split" as const,
    title: "Split Bill",
    desc: "Split an expense evenly",
    icon: Receipt,
    accent: "text-sky-700 bg-sky-50",
  },
  {
    cmd: "/task",
    mode: "task" as const,
    title: "Checklist",
    desc: "Shared to-do list",
    icon: CheckSquare,
    accent: "text-amber-700 bg-amber-50",
  },
];

export function MessageComposer({ conversation }: MessageComposerProps) {
  const { state, sendMessage } = useHush();
  const [text, setText] = useState("");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [builderMode, setBuilderMode] = useState<BuilderMode>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [customDateTime, setCustomDateTime] = useState("");
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [pendingAttachment, setPendingAttachment] =
    useState<MediaAttachment | null>(null);

  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [pollAllowMultiple, setPollAllowMultiple] = useState(false);

  const [splitDesc, setSplitDesc] = useState("");
  const [splitAmount, setSplitAmount] = useState("60");

  const [taskTitle, setTaskTitle] = useState("");
  const [taskItems, setTaskItems] = useState<string[]>(["", ""]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isExpired =
    conversation.kind === "room" && conversation.roomStatus === "expired";

  const showPalette = paletteOpen || text.trim().startsWith("/");

  const filteredCommands = useMemo(() => {
    const trimmed = text.trim().toLowerCase();
    if (!trimmed.startsWith("/")) return COMMANDS;
    return COMMANDS.filter((c) => c.cmd.startsWith(trimmed));
  }, [text]);

  const openBuilder = (mode: BuilderMode) => {
    setBuilderMode(mode);
    setPaletteOpen(false);
    if (text.trim().startsWith("/")) setText("");
  };

  const resetBuilders = () => {
    setBuilderMode(null);
    setPollQuestion("");
    setPollOptions(["", ""]);
    setPollAllowMultiple(false);
    setSplitDesc("");
    setSplitAmount("60");
    setTaskTitle("");
    setTaskItems(["", ""]);
  };

  const dispatchMessage = (opts?: { silent?: boolean; scheduledFor?: string }) => {
    if (isExpired) return;
    const trimmed = text.trim();
    if (!trimmed && !pendingAttachment) return;

    sendMessage({
      conversationId: conversation.id,
      content: trimmed || `Shared **${pendingAttachment?.name}**`,
      silent: opts?.silent,
      scheduledFor: opts?.scheduledFor,
      attachments: pendingAttachment ? [pendingAttachment] : undefined,
    });

    setText("");
    setPendingAttachment(null);
    setScheduleOpen(false);
    setPaletteOpen(false);
    textareaRef.current?.focus();
  };

  const handleEmbedMicroApp = (silent = false) => {
    if (!builderMode || isExpired) return;

    let microApp: InlineMicroApp | undefined;
    let fallbackText = text.trim();

    if (builderMode === "poll") {
      const cleanOpts = pollOptions.map((o) => o.trim()).filter(Boolean);
      if (!pollQuestion.trim() || cleanOpts.length < 2) return;
      microApp = {
        kind: "poll",
        id: `poll-${Date.now()}`,
        question: pollQuestion.trim(),
        allowMultiple: pollAllowMultiple,
        options: cleanOpts.map((label, idx) => ({
          id: `opt-${Date.now()}-${idx}`,
          label,
          voterIds: [],
        })),
      };
      fallbackText = fallbackText || "Started a poll:";
    }

    if (builderMode === "split") {
      const amount = Number.parseFloat(splitAmount);
      if (!splitDesc.trim() || !Number.isFinite(amount) || amount <= 0) return;
      const debtors = conversation.participantIds.filter(
        (id) => id !== state.currentUserId
      );
      const splitParticipants = debtors.length > 0 ? debtors : [state.currentUserId];
      const share =
        Math.round(
          (amount / (splitParticipants.length + (debtors.length > 0 ? 1 : 0))) * 100
        ) / 100;

      microApp = {
        kind: "split",
        id: `split-${Date.now()}`,
        description: splitDesc.trim(),
        totalAmount: amount,
        currency: "$",
        paidById: state.currentUserId,
        splits: splitParticipants.map((pid) => ({
          participantId: pid,
          amount: share,
          settled: false,
        })),
      };
      fallbackText = fallbackText || `Expense split for **${splitDesc.trim()}**:`;
    }

    if (builderMode === "task") {
      const cleanItems = taskItems.map((i) => i.trim()).filter(Boolean);
      if (!taskTitle.trim() || cleanItems.length === 0) return;
      microApp = {
        kind: "task",
        id: `task-${Date.now()}`,
        title: taskTitle.trim(),
        items: cleanItems.map((itemText, idx) => ({
          id: `ti-${Date.now()}-${idx}`,
          text: itemText,
          done: false,
          assigneeId: state.currentUserId,
        })),
      };
      fallbackText = fallbackText || `Checklist **${taskTitle.trim()}**:`;
    }

    if (!microApp) return;

    sendMessage({
      conversationId: conversation.id,
      content: fallbackText,
      silent,
      microApp,
    });
    setText("");
    resetBuilders();
  };

  const schedulePreset = (type: "15m" | "tonight" | "tomorrow9") => {
    const date = new Date();
    if (type === "15m") {
      date.setMinutes(date.getMinutes() + 15);
    } else if (type === "tonight") {
      date.setHours(20, 0, 0, 0);
      if (date.getTime() <= Date.now()) date.setDate(date.getDate() + 1);
    } else {
      date.setDate(date.getDate() + 1);
      date.setHours(9, 0, 0, 0);
    }
    dispatchMessage({ scheduledFor: date.toISOString(), silent: true });
  };

  const handleCustomSchedule = () => {
    if (!customDateTime) return;
    const parsed = new Date(customDateTime);
    if (Number.isNaN(parsed.getTime())) return;
    dispatchMessage({ scheduledFor: parsed.toISOString(), silent: true });
    setCustomDateTime("");
  };

  const attachDemoArtifact = () => {
    setPendingAttachment({
      id: `att-${Date.now()}`,
      name: `notes-${new Date().getHours()}${new Date().getMinutes()}.pdf`,
      kind: "doc",
      sizeLabel: "42 KB",
      mimeType: "application/pdf",
    });
    setPaletteOpen(false);
  };

  if (isExpired) {
    return (
      <div className="border-t border-slate-200 bg-[#F0F2F5] px-4 py-3 text-center text-[13px] text-slate-500">
        This Hush Room has self-destructed and cannot receive new messages.
      </div>
    );
  }

  return (
    <div className="relative border-t border-blue-100 bg-white px-3 py-2.5 sm:px-4">
      {/* '+' Menu / Slash Command Picker */}
      <AnimatePresence>
        {showPalette && !builderMode && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.14 }}
            className="absolute bottom-full left-3 z-30 mb-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl sm:left-4"
          >
            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Add to Chat
              </span>
              <button
                type="button"
                onClick={() => {
                  setPaletteOpen(false);
                  if (text.trim().startsWith("/")) setText("");
                }}
                className="rounded-full p-0.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="space-y-1">
              {filteredCommands.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.cmd}
                    type="button"
                    onClick={() => openBuilder(item.mode)}
                    className="flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-slate-50"
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${item.accent}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-slate-900">
                        {item.title}{" "}
                        <span className="font-mono text-[11px] font-normal text-slate-400">
                          {item.cmd}
                        </span>
                      </p>
                      <p className="text-[11.5px] text-slate-500">{item.desc}</p>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={attachDemoArtifact}
                className="flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-slate-50"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                  <Paperclip className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-slate-900">
                    Attach Document
                  </p>
                  <p className="text-[11.5px] text-slate-500">
                    Share an encrypted file
                  </p>
                </div>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inline Micro-App Builder */}
      <AnimatePresence>
        {builderMode && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mb-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm"
          >
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[13px] font-semibold text-slate-900">
                {builderMode === "poll" && "Create Poll"}
                {builderMode === "split" && "Split an Expense"}
                {builderMode === "task" && "Create Checklist"}
              </span>
              <button
                type="button"
                onClick={resetBuilders}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {builderMode === "poll" && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="Ask a question..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
                {pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) =>
                        setPollOptions((prev) =>
                          prev.map((v, i) => (i === idx ? e.target.value : v))
                        )
                      }
                      placeholder={`Option ${idx + 1}`}
                      className="h-8 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-[12.5px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPollOptions((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="rounded p-1 text-slate-400 hover:text-slate-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPollOptions((prev) => [...prev, ""])}
                      className="text-[12px] font-semibold text-blue-700 hover:underline"
                    >
                      + Add option
                    </button>
                    <label className="flex cursor-pointer items-center gap-1.5 text-[12px] text-slate-600">
                      <input
                        type="checkbox"
                        checked={pollAllowMultiple}
                        onChange={(e) => setPollAllowMultiple(e.target.checked)}
                        className="rounded border-slate-300 accent-blue-600"
                      />
                      Allow multiple
                    </label>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={
                        !pollQuestion.trim() ||
                        pollOptions.filter((o) => o.trim()).length < 2
                      }
                      onClick={() => handleEmbedMicroApp(true)}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <BellOff className="h-3.5 w-3.5 text-amber-600" />
                      Silent
                    </button>
                    <button
                      type="button"
                      disabled={
                        !pollQuestion.trim() ||
                        pollOptions.filter((o) => o.trim()).length < 2
                      }
                      onClick={() => handleEmbedMicroApp(false)}
                      className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Send Poll
                    </button>
                  </div>
                </div>
              </div>
            )}

            {builderMode === "split" && (
              <div className="space-y-2">
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={splitDesc}
                    onChange={(e) => setSplitDesc(e.target.value)}
                    placeholder="What was it for? (e.g. Dinner)"
                    className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none sm:col-span-2"
                  />
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={splitAmount}
                    onChange={(e) => setSplitAmount(e.target.value)}
                    placeholder="Total ($)"
                    className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11.5px] text-slate-500">
                    Splits evenly across {conversation.participantIds.length} people
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={
                        !splitDesc.trim() ||
                        !Number.isFinite(Number.parseFloat(splitAmount)) ||
                        Number.parseFloat(splitAmount) <= 0
                      }
                      onClick={() => handleEmbedMicroApp(true)}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <BellOff className="h-3.5 w-3.5 text-amber-600" />
                      Silent
                    </button>
                    <button
                      type="button"
                      disabled={
                        !splitDesc.trim() ||
                        !Number.isFinite(Number.parseFloat(splitAmount)) ||
                        Number.parseFloat(splitAmount) <= 0
                      }
                      onClick={() => handleEmbedMicroApp(false)}
                      className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Send Split
                    </button>
                  </div>
                </div>
              </div>
            )}

            {builderMode === "task" && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Checklist title..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
                {taskItems.map((item, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={item}
                    onChange={(e) =>
                      setTaskItems((prev) =>
                        prev.map((v, i) => (i === idx ? e.target.value : v))
                      )
                    }
                    placeholder={`Item ${idx + 1}`}
                    className="h-8 w-full rounded-xl border border-slate-200 bg-white px-3 text-[12.5px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                  />
                ))}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setTaskItems((prev) => [...prev, ""])}
                    className="text-[12px] font-semibold text-blue-700 hover:underline"
                  >
                    + Add item
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={
                        !taskTitle.trim() ||
                        taskItems.filter((i) => i.trim()).length === 0
                      }
                      onClick={() => handleEmbedMicroApp(true)}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <BellOff className="h-3.5 w-3.5 text-amber-600" />
                      Silent
                    </button>
                    <button
                      type="button"
                      disabled={
                        !taskTitle.trim() ||
                        taskItems.filter((i) => i.trim()).length === 0
                      }
                      onClick={() => handleEmbedMicroApp(false)}
                      className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Send Checklist
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pending attachment pill */}
      {pendingAttachment && (
        <div className="mb-2 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[12px] text-slate-700">
          <span className="truncate">
            Attached: <strong>{pendingAttachment.name}</strong> (
            {pendingAttachment.sizeLabel})
          </span>
          <button
            type="button"
            onClick={() => setPendingAttachment(null)}
            className="text-slate-400 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {state.focusMode === "stealth" && (
        <div className="mb-1.5 flex items-center gap-1.5 px-1 text-[11px] font-medium text-indigo-700">
          <EyeOff className="h-3 w-3" />
          <span>Stealth mode on — messages send silently without notification alerts.</span>
        </div>
      )}

      {/* Simple WhatsApp-style Bottom Bar */}
      {recordingVoice ? (
        <VoiceRecorderBar
          onCancel={() => setRecordingVoice(false)}
          onSendVoice={(attachment, silent) => {
            sendMessage({
              conversationId: conversation.id,
              content: "",
              silent,
              attachments: [attachment],
            });
            setRecordingVoice(false);
          }}
        />
      ) : (
        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => setPaletteOpen((v) => !v)}
            title="Add poll, split, checklist, or file (or type /)"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
              showPalette
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            <Plus className="h-5 w-5" />
          </button>

          <div className="flex flex-1 items-end rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 focus-within:border-blue-500 focus-within:bg-white">
            <textarea
              ref={textareaRef}
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (text.trim() === "/poll") return openBuilder("poll");
                  if (text.trim() === "/split") return openBuilder("split");
                  if (text.trim() === "/task") return openBuilder("task");
                  dispatchMessage({ silent: false });
                }
              }}
              placeholder="Type a message (or /poll, /split, /task)"
              className="max-h-32 min-h-[28px] flex-1 resize-none bg-transparent py-1 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          {/* Voice Message Record Button */}
          <button
            type="button"
            onClick={() => setRecordingVoice(true)}
            aria-label="Record voice message"
            title="Record voice message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-blue-700 shadow-sm transition-colors hover:bg-blue-100"
          >
            <Mic className="h-[18px] w-[18px]" />
          </button>

          {/* Schedule Send Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setScheduleOpen((v) => !v)}
            title="Schedule message for later"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm transition-colors ${
              scheduleOpen
                ? "text-indigo-600 ring-2 ring-indigo-500/30"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Clock className="h-[18px] w-[18px]" />
          </button>

          <AnimatePresence>
            {scheduleOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className="absolute bottom-full right-0 z-30 mb-2 w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-slate-900">
                    Schedule Send
                  </span>
                  <button
                    type="button"
                    onClick={() => setScheduleOpen(false)}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                {!text.trim() && !pendingAttachment && (
                  <p className="mb-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800">
                    Type a message first, then choose a delivery time.
                  </p>
                )}
                <div className="space-y-1">
                  <button
                    type="button"
                    disabled={!text.trim() && !pendingAttachment}
                    onClick={() => schedulePreset("15m")}
                    className="flex w-full items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-left text-[12.5px] text-slate-800 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>In 15 minutes</span>
                    <span className="font-mono text-[11px] text-slate-400">+15m</span>
                  </button>
                  <button
                    type="button"
                    disabled={!text.trim() && !pendingAttachment}
                    onClick={() => schedulePreset("tonight")}
                    className="flex w-full items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-left text-[12.5px] text-slate-800 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>Tonight at 8:00 PM</span>
                    <span className="font-mono text-[11px] text-slate-400">20:00</span>
                  </button>
                  <button
                    type="button"
                    disabled={!text.trim() && !pendingAttachment}
                    onClick={() => schedulePreset("tomorrow9")}
                    className="flex w-full items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-left text-[12.5px] text-slate-800 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>Tomorrow at 9:00 AM</span>
                    <span className="font-mono text-[11px] text-slate-400">09:00</span>
                  </button>
                </div>

                <div className="mt-2.5 border-t border-slate-100 pt-2.5">
                  <label className="mb-1 block text-[11px] text-slate-500">
                    Custom time
                  </label>
                  <input
                    type="datetime-local"
                    value={customDateTime}
                    onChange={(e) => setCustomDateTime(e.target.value)}
                    className="mb-2 h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 font-mono text-[11px] text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!customDateTime || (!text.trim() && !pendingAttachment)}
                    onClick={handleCustomSchedule}
                    className="w-full rounded-xl bg-blue-600 py-1.5 text-[12px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {customDateTime
                      ? `Send ${formatScheduledLabel(customDateTime)}`
                      : "Pick date & time"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Silent Send Button */}
        <button
          type="button"
          onClick={() => dispatchMessage({ silent: true })}
          disabled={!text.trim() && !pendingAttachment}
          title="Send silently (no notification sound or alert)"
          className="flex h-10 items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 text-[12px] font-semibold text-amber-800 shadow-sm transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <BellOff className="h-4 w-4" />
          <span className="hidden md:inline">Silent</span>
        </button>

        {/* Primary Send Button */}
        <button
          type="button"
          onClick={() => dispatchMessage({ silent: false })}
          disabled={!text.trim() && !pendingAttachment}
          aria-label="Send message"
          title="Send message (Enter)"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
        </div>
      )}

      <div className="mt-1 hidden items-center justify-between px-2 text-[10.5px] text-slate-400 sm:flex">
        <span>Press Enter to send • Shift+Enter for new line</span>
        <span>Type / for /poll, /split, /task</span>
      </div>
    </div>
  );
}
