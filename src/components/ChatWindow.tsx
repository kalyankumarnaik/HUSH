"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BellOff,
  Clock,
  EyeOff,
  FileText,
  Flame,
  Image as ImageIcon,
  Info,
  Lock,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { InlineMicroCards } from "@/components/InlineMicroCards";
import { MarkdownText } from "@/components/MarkdownText";
import { ReadDotsBadge } from "@/components/ReadDotsBadge";
import { UserAvatar } from "@/components/UserAvatar";
import { VoiceMessagePlayer } from "@/components/VoiceMessagePlayer";
import { useHush } from "@/context/HushContext";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { resolveChatBackgroundStyle } from "@/lib/chatBackgrounds";
import {
  formatCountdown,
  formatScheduledLabel,
  formatShortTime,
} from "@/lib/formatters";

interface ChatWindowProps {
  vaultOpen: boolean;
  onToggleVault: () => void;
  onOpenDigest: () => void;
  onOpenWallpaper: () => void;
  onMobileBack?: () => void;
  jumpToMessageId?: string | null;
  onClearJump?: () => void;
  safetyOpenSignal?: number;
}

const SENDER_COLORS = [
  "text-blue-700",
  "text-sky-700",
  "text-indigo-700",
  "text-cyan-700",
  "text-slate-700",
];

function getSenderColor(senderId: string): string {
  let sum = 0;
  for (let i = 0; i < senderId.length; i += 1) sum += senderId.charCodeAt(i);
  return SENDER_COLORS[sum % SENDER_COLORS.length];
}

export function ChatWindow({
  vaultOpen,
  onToggleVault,
  onOpenDigest,
  onOpenWallpaper,
  onMobileBack,
  jumpToMessageId,
  onClearJump,
  safetyOpenSignal,
}: ChatWindowProps) {
  const {
    state,
    nowMs,
    selectedConversation,
    selectedMessages,
    deliverScheduledNow,
    cancelScheduledMessage,
    sendThreadReply,
    votePoll,
    toggleSplitSettled,
    toggleTaskItem,
    addTaskItem,
    setSafetyVerified,
    expireRoomNow,
    markConversationRead,
    toggleMessageRead,
  } = useHush();

  const [activeThreadMessageId, setActiveThreadMessageId] = useState<string | null>(null);
  const [threadInput, setThreadInput] = useState("");
  const [safetyModalOpen, setSafetyModalOpen] = useState(false);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    setActiveThreadMessageId(null);
  }, [selectedConversation?.id]);

  useEscapeKey(safetyModalOpen, () => setSafetyModalOpen(false));
  useEscapeKey(Boolean(activeThreadMessageId) && !safetyModalOpen, () =>
    setActiveThreadMessageId(null)
  );

  useEffect(() => {
    if (safetyOpenSignal && safetyOpenSignal > 0) {
      setSafetyModalOpen(true);
    }
  }, [safetyOpenSignal]);

  useEffect(() => {
    if (!jumpToMessageId) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [selectedMessages.length, jumpToMessageId]);

  useEffect(() => {
    if (!jumpToMessageId) return;
    const el = msgRefs.current[jumpToMessageId];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightedMsgId(jumpToMessageId);
      const t = window.setTimeout(() => setHighlightedMsgId(null), 1800);
      onClearJump?.();
      return () => window.clearTimeout(t);
    }
  }, [jumpToMessageId, onClearJump]);

  const activeThreadMessage = useMemo(
    () => selectedMessages.find((m) => m.id === activeThreadMessageId) ?? null,
    [selectedMessages, activeThreadMessageId]
  );

  if (!selectedConversation) {
    return (
      <div className="hush-chat-bg flex flex-1 items-center justify-center text-sm text-slate-500">
        Select a chat to start messaging.
      </div>
    );
  }

  const activeBg =
    selectedConversation.background ?? state.defaultChatBackground;
  const bgStyle = resolveChatBackgroundStyle(activeBg);

  const unreadCount = selectedMessages.filter(
    (m) => m.unread && m.status !== "scheduled"
  ).length;

  const peerId =
    selectedConversation.kind === "direct"
      ? selectedConversation.participantIds.find((id) => id !== state.currentUserId)
      : undefined;
  const peer = peerId ? state.participants[peerId] : undefined;

  const roomCountdown =
    selectedConversation.kind === "room" && selectedConversation.expiresAt
      ? formatCountdown(selectedConversation.expiresAt, nowMs)
      : null;

  const isExpired =
    selectedConversation.kind === "room" &&
    selectedConversation.roomStatus === "expired";

  const typingNames =
    selectedConversation.privacy.sendTypingIndicators &&
    selectedConversation.typingParticipantIds?.length
      ? selectedConversation.typingParticipantIds
          .map((id) => state.participants[id]?.name.split(" ")[0])
          .filter(Boolean)
      : [];

  const handleSendThread = (silent = false) => {
    if (!activeThreadMessage || !threadInput.trim()) return;
    sendThreadReply({
      conversationId: selectedConversation.id,
      messageId: activeThreadMessage.id,
      content: threadInput.trim(),
      silent,
    });
    setThreadInput("");
  };

  const callModeVideo =
    selectedConversation.kind === "direct" ? "video" : "group";

  return (
    <div className="relative flex min-w-0 flex-1 overflow-hidden">
      {/* Main Chat Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Blue & White Top Header */}
        <header className="flex items-center justify-between gap-3 border-b border-blue-100 bg-white px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-3">
            {onMobileBack && (
              <button
                type="button"
                onClick={onMobileBack}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-600 hover:bg-blue-50 lg:hidden"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}

            <button
              type="button"
              onClick={onToggleVault}
              className="flex min-w-0 items-center gap-3 text-left"
            >
              {selectedConversation.kind === "room" ? (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white">
                  <Timer className="h-5 w-5" />
                </div>
              ) : selectedConversation.kind === "group" ? (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[13px] font-semibold text-white">
                  KS
                </div>
              ) : (
                <UserAvatar
                  name={peer?.name ?? selectedConversation.title}
                  initials={
                    peer?.avatarInitials ?? selectedConversation.title.slice(0, 2)
                  }
                  color={peer?.avatarColor ?? "#2563EB"}
                  image={peer?.avatarImage}
                  sizeClass="h-10 w-10"
                />
              )}

              <div className="min-w-0">
                <h2 className="truncate text-[15px] font-semibold text-slate-900">
                  {selectedConversation.title}
                </h2>
                <p className="truncate text-[12px] text-slate-500">
                  {selectedConversation.kind === "direct" && peer ? (
                    selectedConversation.privacy.shareOnlinePresence ? (
                      peer.online ? (
                        <span className="font-medium text-blue-600">online</span>
                      ) : (
                        `last seen ${peer.lastSeen ?? "recently"}`
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <EyeOff className="h-3 w-3" />
                        online status hidden
                      </span>
                    )
                  ) : (
                    selectedConversation.subtitle ??
                    `${selectedConversation.participantIds.length} participants`
                  )}
                </p>
              </div>
            </button>
          </div>

          {/* Right Header Actions */}
          <div className="flex shrink-0 items-center gap-1">
            {roomCountdown && (
              <div className="mr-1 flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium ${
                    roomCountdown.expired
                      ? "bg-slate-100 text-slate-500"
                      : roomCountdown.urgent
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-800"
                  }`}
                >
                  <Timer className="h-3.5 w-3.5" />
                  {roomCountdown.expired ? "Wiped" : roomCountdown.label}
                </span>

                {!isExpired && (
                  <button
                    type="button"
                    onClick={() => expireRoomNow(selectedConversation.id)}
                    title="Wipe room now"
                    className="hidden items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11.5px] font-medium text-rose-700 hover:bg-rose-100 sm:inline-flex"
                  >
                    <Trash2 className="h-3 w-3" />
                    Wipe
                  </button>
                )}
              </div>
            )}

            {/* Voice Call */}
            <Link
              href={`/calls?mode=voice&conv=${encodeURIComponent(
                selectedConversation.id
              )}&autostart=1`}
              title="Start Voice Call"
              className="flex h-9 w-9 items-center justify-center rounded-full text-blue-600 transition-colors hover:bg-blue-50"
            >
              <Phone className="h-[18px] w-[18px]" />
            </Link>

            {/* Video / Group Call */}
            <Link
              href={`/calls?mode=${callModeVideo}&conv=${encodeURIComponent(
                selectedConversation.id
              )}&autostart=1`}
              title={
                selectedConversation.kind === "direct"
                  ? "Start Video Call"
                  : "Start Group Video Call"
              }
              className="flex h-9 w-9 items-center justify-center rounded-full text-blue-600 transition-colors hover:bg-blue-50"
            >
              <Video className="h-[18px] w-[18px]" />
            </Link>

            {/* Chat Wallpaper Picker */}
            <button
              type="button"
              onClick={onOpenWallpaper}
              title="Set chat background image"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
            >
              <ImageIcon className="h-[18px] w-[18px]" />
            </button>

            {/* Hush Digest */}
            <button
              type="button"
              onClick={onOpenDigest}
              className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-[12px] font-semibold text-blue-700 transition-colors hover:bg-blue-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Digest</span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* E2EE Lock / Verify */}
            <button
              type="button"
              onClick={() => setSafetyModalOpen(true)}
              title="Verify encryption safety code"
              className={`hidden h-9 w-9 items-center justify-center rounded-full transition-colors sm:flex ${
                selectedConversation.safetyVerified
                  ? "text-blue-600 hover:bg-blue-50"
                  : "text-amber-600 hover:bg-amber-50"
              }`}
            >
              <Lock className="h-4 w-4" />
            </button>

            {/* Info Drawer */}
            <button
              type="button"
              onClick={onToggleVault}
              title="Chat info, wallpaper & privacy"
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                vaultOpen
                  ? "bg-blue-100 text-blue-800"
                  : "text-slate-600 hover:bg-blue-50"
              }`}
            >
              <Info className="h-[18px] w-[18px]" />
            </button>
          </div>
        </header>

        {/* Unread Catch-Up Bar */}
        {unreadCount > 0 && !isExpired && (
          <div className="flex items-center justify-between gap-2 border-b border-blue-100 bg-blue-50/90 px-4 py-1.5 text-[12px] text-blue-950">
            <span>
              <strong>{unreadCount}</strong> unread messages
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenDigest}
                className="font-semibold text-blue-700 hover:underline"
              >
                Summarize with Hush Digest
              </button>
              <button
                type="button"
                onClick={() => markConversationRead(selectedConversation.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-slate-700 transition-colors hover:bg-blue-50"
              >
                <ReadDotsBadge isRead={unreadCount === 0} size="sm" />
                <span>Mark read</span>
              </button>
            </div>
          </div>
        )}

        {/* Message Stream with Custom / Device Wallpaper */}
        <div className="relative flex-1 overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 transition-all duration-300"
            style={{
              ...bgStyle,
              filter: activeBg?.blur ? `blur(${activeBg.blur}px)` : undefined,
              transform: activeBg?.blur ? "scale(1.04)" : undefined,
            }}
          />
          {activeBg?.kind === "image" && (
            <div
              className="pointer-events-none absolute inset-0 bg-white"
              style={{ opacity: activeBg.overlayOpacity ?? 0.18 }}
            />
          )}

          <div className="relative z-10 h-full overflow-y-auto px-4 py-4 sm:px-8">
            {isExpired ? (
              <div className="mx-auto mt-14 max-w-md rounded-2xl border border-blue-100 bg-white/95 p-6 text-center shadow-sm backdrop-blur-sm">
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                  <Flame className="h-5 w-5" />
                </div>
                <h3 className="text-[15px] font-semibold text-slate-900">
                  This Hush Room self-destructed
                </h3>
                <p className="mt-1.5 text-[13px] text-slate-500">
                  All messages, tasks, and encryption keys were automatically wiped when
                  the timer expired.
                </p>
                {selectedConversation.wipedAt && (
                  <p className="mt-2 font-mono text-[11px] text-slate-400">
                    Wiped at {formatShortTime(selectedConversation.wipedAt)}
                  </p>
                )}
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-2.5">
                {/* Calm Encryption Notice Pill */}
                <div className="mb-4 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setSafetyModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/90 px-3 py-1.5 text-[11.5px] text-slate-600 shadow-sm ring-1 ring-blue-900/5 backdrop-blur-sm hover:bg-white"
                  >
                    <Lock className="h-3 w-3 text-blue-600" />
                    <span>
                      Messages are end-to-end encrypted. Tap to verify safety code.
                    </span>
                  </button>
                </div>

                {selectedMessages.map((msg) => {
                  const isMine = msg.senderId === state.currentUserId;
                  const sender = state.participants[msg.senderId];
                  const isScheduled = msg.status === "scheduled";
                  const isHighlighted = highlightedMsgId === msg.id;
                  const showSenderName =
                    !isMine && selectedConversation.kind !== "direct";

                  return (
                    <motion.div
                      key={msg.id}
                      ref={(el) => {
                        msgRefs.current[msg.id] = el;
                      }}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.14 }}
                      className={`group flex flex-col ${
                        isMine ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`relative max-w-[88%] rounded-2xl px-3.5 py-2 shadow-sm sm:max-w-[72%] ${
                          isHighlighted
                            ? "ring-2 ring-blue-600"
                            : "ring-1 ring-slate-900/[0.06]"
                        } ${
                          isScheduled
                            ? "border border-dashed border-blue-400 bg-blue-50/95"
                            : isMine
                              ? "rounded-tr-sm bg-[#DBEAFE]"
                              : "rounded-tl-sm bg-white"
                        }`}
                      >
                        {/* Reply Chip (hover on desktop, always accessible on touch) */}
                        <button
                          type="button"
                          onClick={() => setActiveThreadMessageId(msg.id)}
                          className={`absolute top-2 flex items-center gap-1 rounded-full border border-blue-100 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 shadow-sm hover:text-blue-700 sm:hidden sm:group-hover:flex ${
                            isMine ? "right-full mr-2" : "left-full ml-2"
                          }`}
                        >
                          <MessageSquare className="h-3 w-3" />
                          <span className="hidden sm:inline">Reply</span>
                        </button>

                        {showSenderName && (
                          <div
                            className={`mb-0.5 text-[12px] font-semibold ${getSenderColor(
                              msg.senderId
                            )}`}
                          >
                            {sender?.name ?? "Member"}
                          </div>
                        )}

                        {isScheduled && msg.scheduledFor && (
                          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/90 px-2.5 py-1 text-[11.5px] text-blue-800">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Scheduled for {formatScheduledLabel(msg.scheduledFor)}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  deliverScheduledNow(selectedConversation.id, msg.id)
                                }
                                className="font-semibold text-blue-600 hover:underline"
                              >
                                Send now
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  cancelScheduledMessage(selectedConversation.id, msg.id)
                                }
                                className="font-medium text-rose-600 hover:underline"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}

                        {msg.content && <MarkdownText content={msg.content} />}

                        {msg.attachments?.map((att) =>
                          att.kind === "audio" ? (
                            <VoiceMessagePlayer
                              key={att.id}
                              attachment={att}
                              isMine={isMine}
                            />
                          ) : (
                            <div
                              key={att.id}
                              className="mt-2 flex items-center gap-2.5 rounded-xl border border-blue-100 bg-slate-50 p-2"
                            >
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                                {att.kind === "image" ? (
                                  <ImageIcon className="h-4 w-4" />
                                ) : (
                                  <FileText className="h-4 w-4" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[12.5px] font-medium text-slate-800">
                                  {att.name}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {att.sizeLabel}
                                </p>
                              </div>
                            </div>
                          )
                        )}

                        {msg.microApp && (
                          <InlineMicroCards
                            microApp={msg.microApp}
                            conversationId={selectedConversation.id}
                            messageId={msg.id}
                            currentUserId={state.currentUserId}
                            participants={state.participants}
                            onVotePoll={votePoll}
                            onToggleSplit={toggleSplitSettled}
                            onToggleTask={toggleTaskItem}
                            onAddTaskItem={addTaskItem}
                          />
                        )}

                        <div className="mt-1 flex items-center justify-between gap-3">
                          {msg.threadReplies.length > 0 ? (
                            <button
                              type="button"
                              onClick={() => setActiveThreadMessageId(msg.id)}
                              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-blue-700 hover:underline"
                            >
                              <MessageSquare className="h-3 w-3" />
                              {msg.threadReplies.length}{" "}
                              {msg.threadReplies.length === 1 ? "reply" : "replies"}
                            </button>
                          ) : (
                            <span />
                          )}

                          <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500">
                            {msg.silent && (
                              <span
                                title="Delivered silently"
                                className="inline-flex items-center gap-0.5 text-amber-700"
                              >
                                <BellOff className="h-2.5 w-2.5" />
                                Silent
                              </span>
                            )}
                            <span>{formatShortTime(msg.createdAt)}</span>
                            {!isScheduled && (
                              <button
                                type="button"
                                onClick={() =>
                                  toggleMessageRead(selectedConversation.id, msg.id)
                                }
                                title={
                                  isMine
                                    ? selectedConversation.privacy.sendReadReceipts &&
                                      msg.status === "read"
                                      ? "Read (click to toggle)"
                                      : "Unread / delivered (click to mark read)"
                                    : !msg.unread
                                      ? "Read (click to mark unread)"
                                      : "Unread (click to mark read)"
                                }
                                className="inline-flex items-center rounded-full px-1 py-0.5 transition-colors hover:bg-black/5"
                              >
                                <ReadDotsBadge
                                  isRead={
                                    isMine
                                      ? selectedConversation.privacy.sendReadReceipts &&
                                        msg.status === "read"
                                      : !msg.unread
                                  }
                                  size="sm"
                                />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {typingNames.length > 0 && (
                  <div className="flex w-fit items-center gap-2 rounded-full bg-white/95 px-3 py-1 text-[12px] text-blue-700 shadow-sm">
                    <span>{typingNames.join(", ")} is typing…</span>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Sub-Thread Drawer */}
      <AnimatePresence>
        {activeThreadMessage && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="flex h-full shrink-0 flex-col overflow-hidden border-l border-blue-100 bg-white"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div>
                <h3 className="text-[14px] font-semibold text-slate-900">Replies</h3>
                <p className="text-[11px] text-slate-500">Side thread</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveThreadMessageId(null)}
                className="rounded-full p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="hush-chat-bg flex-1 space-y-2.5 overflow-y-auto p-3.5">
              <div className="rounded-xl border border-blue-100 bg-white p-3 shadow-sm">
                <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-800">
                    {state.participants[activeThreadMessage.senderId]?.name ?? "User"}
                  </span>
                  <span>{formatShortTime(activeThreadMessage.createdAt)}</span>
                </div>
                <MarkdownText content={activeThreadMessage.content} />
              </div>

              {activeThreadMessage.threadReplies.map((reply) => {
                const author = state.participants[reply.senderId];
                const isMine = reply.senderId === state.currentUserId;
                return (
                  <div
                    key={reply.id}
                    className={`rounded-xl p-2.5 shadow-sm ring-1 ring-black/[0.05] ${
                      isMine ? "bg-[#DBEAFE]" : "bg-white"
                    }`}
                  >
                    <div className="mb-0.5 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-800">
                        {isMine ? "You" : author?.name ?? "Member"}
                      </span>
                      <span className="text-slate-500">
                        {formatShortTime(reply.createdAt)}
                      </span>
                    </div>
                    <MarkdownText content={reply.content} />
                  </div>
                );
              })}
            </div>

            <div className="border-t border-slate-200 bg-white p-2.5">
              <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2 py-1">
                <input
                  type="text"
                  value={threadInput}
                  onChange={(e) => setThreadInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSendThread(false);
                    }
                  }}
                  placeholder="Write a reply..."
                  className="h-8 flex-1 bg-transparent px-2 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleSendThread(true)}
                  disabled={!threadInput.trim()}
                  title="Reply silently"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-amber-600 hover:bg-amber-100 disabled:opacity-40"
                >
                  <BellOff className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSendThread(false)}
                  disabled={!threadInput.trim()}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Safety Code Modal */}
      <AnimatePresence>
        {safetyModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSafetyModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="relative z-10 w-full max-w-md rounded-2xl border border-blue-100 bg-white p-5 shadow-xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold text-slate-900">
                      Verify Security Code
                    </h3>
                    <p className="text-[12px] text-slate-500">
                      {selectedConversation.title} • End-to-End Encrypted
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSafetyModalOpen(false)}
                  className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-blue-700">
                  Safety Fingerprint
                </p>
                <p className="font-mono text-[13px] leading-relaxed tracking-wider text-slate-800">
                  {selectedConversation.safetyFingerprint}
                </p>
              </div>

              <div className="mt-4 space-y-1.5">
                {selectedConversation.participantIds.map((pid) => {
                  const member = state.participants[pid];
                  if (!member) return null;
                  return (
                    <div
                      key={pid}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2"
                    >
                      <span className="text-[12.5px] font-medium text-slate-800">
                        {member.name}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {member.publicKeyFingerprint}
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  setSafetyVerified(
                    selectedConversation.id,
                    !selectedConversation.safetyVerified
                  )
                }
                className={`mt-5 w-full rounded-xl py-2.5 text-[13px] font-semibold transition-colors ${
                  selectedConversation.safetyVerified
                    ? "bg-blue-100 text-blue-800 hover:bg-blue-200"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {selectedConversation.safetyVerified
                  ? "Verified ✓ (Tap to reset)"
                  : "Mark Security Code Verified"}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
