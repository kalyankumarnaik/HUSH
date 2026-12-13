"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BellOff,
  Clock,
  EyeOff,
  Flame,
  MessageSquarePlus,
  Moon,
  PhoneCall,
  Plus,
  RotateCcw,
  Search,
  Timer,
  User,
  Zap,
} from "lucide-react";
import { UserAvatar } from "@/components/UserAvatar";
import { useHush } from "@/context/HushContext";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { formatCountdown, formatShortTime } from "@/lib/formatters";
import type { Conversation, FocusMode } from "@/types/hush";

interface SidebarProps {
  onOpenCreateRoom: () => void;
  onOpenProfile: () => void;
  onOpenNewChat: () => void;
  onMobileSelectChat?: () => void;
}

type FilterView = "all" | "chats" | "rooms";

const FOCUS_META: Record<
  FocusMode,
  { label: string; pill: string; icon: React.ComponentType<{ className?: string }> }
> = {
  active: {
    label: "Active",
    pill: "border-blue-200 bg-blue-50 text-blue-700",
    icon: Zap,
  },
  quiet_hours: {
    label: "Quiet",
    pill: "border-amber-200 bg-amber-50 text-amber-800",
    icon: Moon,
  },
  stealth: {
    label: "Stealth",
    pill: "border-indigo-200 bg-indigo-50 text-indigo-700",
    icon: EyeOff,
  },
};

export function Sidebar({
  onOpenCreateRoom,
  onOpenProfile,
  onOpenNewChat,
  onMobileSelectChat,
}: SidebarProps) {
  const {
    state,
    sessionUser,
    nowMs,
    setFocusMode,
    selectConversation,
    resetDemoWorkspace,
  } = useHush();

  const [filter, setFilter] = useState<FilterView>("all");
  const [query, setQuery] = useState("");
  const [focusMenuOpen, setFocusMenuOpen] = useState(false);

  useEscapeKey(focusMenuOpen, () => setFocusMenuOpen(false));

  const normalizedQuery = query.trim().toLowerCase();

  const filteredConversations = useMemo(() => {
    return state.conversations.filter((conv) => {
      if (filter === "chats" && conv.kind === "room") return false;
      if (filter === "rooms" && conv.kind !== "room") return false;
      if (!normalizedQuery) return true;
      const msgs = state.messages[conv.id] ?? [];
      const inTitle = conv.title.toLowerCase().includes(normalizedQuery);
      const inMsgs = msgs.some((m) =>
        m.content.toLowerCase().includes(normalizedQuery)
      );
      return inTitle || inMsgs;
    });
  }, [filter, state.conversations, state.messages, normalizedQuery]);

  const activeFocus = FOCUS_META[state.focusMode];
  const FocusIcon = activeFocus.icon;

  const handleSelectConversation = (convId: string) => {
    selectConversation(convId);
    onMobileSelectChat?.();
  };

  return (
    <aside className="flex h-full w-full flex-col border-r border-blue-100 bg-white">
      {/* Header with Hush Logo + Profile Access */}
      <div className="flex items-center justify-between gap-2 border-b border-blue-50 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <img
            src="/hush-icon.png"
            alt="Hush Logo"
            className="h-8 w-8 rounded-xl object-cover shadow-sm"
          />
          <span className="text-[15px] font-bold tracking-tight text-slate-900">
            Hush
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenProfile}
          title="Open your profile & personal details"
          className="group flex min-w-0 items-center gap-2 rounded-full border border-blue-100 bg-blue-50/50 py-1 pl-1 pr-2.5 text-left transition-colors hover:bg-blue-100/70"
        >
          <div className="relative shrink-0">
            <UserAvatar
              name={sessionUser?.name ?? "Hush"}
              initials={sessionUser?.avatarInitials ?? "HU"}
              color={sessionUser?.avatarColor ?? "#2563EB"}
              image={sessionUser?.avatarImage}
              sizeClass="h-7 w-7"
              textClass="text-[11px]"
            />
            <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border border-white bg-blue-500" />
          </div>
          <span className="max-w-[110px] truncate text-[12px] font-semibold text-slate-800 group-hover:text-blue-700">
            {sessionUser?.name?.split(" ")[0] ?? "Profile"}
          </span>
        </button>
      </div>

      {/* Quick Action Bar */}
      <div className="flex items-center justify-between px-3.5 py-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setFocusMenuOpen((v) => !v)}
            title="Switch Focus Mode"
            className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${activeFocus.pill}`}
          >
            <FocusIcon className="h-3 w-3" />
            <span>{activeFocus.label}</span>
          </button>

          {focusMenuOpen && (
            <div className="absolute left-0 top-full z-30 mt-1.5 w-48 rounded-xl border border-blue-100 bg-white p-1.5 shadow-lg">
              {(Object.keys(FOCUS_META) as FocusMode[]).map((mode) => {
                const meta = FOCUS_META[mode];
                const Icon = meta.icon;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setFocusMode(mode);
                      setFocusMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] transition-colors ${
                      state.focusMode === mode
                        ? "bg-blue-50 font-semibold text-blue-700"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{meta.label}</span>
                    {mode === "stealth" && (
                      <span className="ml-auto text-[10px] text-slate-400">
                        Silent
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Link
            href="/calls"
            aria-label="Open Voice, Video and Group Calls"
            title="Voice, Video & Group Calls"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-blue-100 bg-blue-50/70 text-blue-700 transition-colors hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          >
            <PhoneCall className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={onOpenNewChat}
            aria-label="Start new chat"
            title="New chat"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          >
            <MessageSquarePlus className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenCreateRoom}
            aria-label="Create ephemeral Hush Room"
            title="New Hush Room"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chats or messages..."
            className="h-9 w-full rounded-xl bg-slate-100 pl-9 pr-3 text-[13px] text-slate-800 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>
      </div>

      {/* Filter Chips + Calls shortcut */}
      <div className="flex items-center justify-between gap-1.5 border-b border-blue-50 px-3 pb-2.5">
        <div className="flex items-center gap-1">
          {(
            [
              { id: "all", label: "All" },
              { id: "chats", label: "Chats" },
              { id: "rooms", label: "Rooms" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                filter === tab.id
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Link
          href="/calls"
          className="rounded-full bg-blue-50 px-3 py-1 text-[11.5px] font-semibold text-blue-700 hover:bg-blue-100"
        >
          Calls
        </Link>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y divide-slate-100">
          {filter === "rooms" && (
            <div className="p-2.5">
              <button
                type="button"
                onClick={onOpenCreateRoom}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-blue-400 bg-blue-50/60 py-2 text-[12.5px] font-medium text-blue-700 hover:bg-blue-50"
              >
                <Flame className="h-3.5 w-3.5" />
                Create Self-Destructing Room
              </button>
            </div>
          )}

          {filteredConversations.length === 0 ? (
            <div className="p-6 text-center text-[13px] text-slate-400">
              No chats match your search.
            </div>
          ) : (
            filteredConversations.map((conv) => (
              <ConversationRow
                key={conv.id}
                conversation={conv}
                isSelected={conv.id === state.selectedConversationId}
                nowMs={nowMs}
                onSelect={() => handleSelectConversation(conv.id)}
              />
            ))
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-blue-50 px-4 py-2 text-[11px] text-slate-500">
        <button
          type="button"
          onClick={onOpenProfile}
          className="flex items-center gap-1.5 font-medium text-slate-600 hover:text-blue-700"
        >
          <User className="h-3 w-3 text-blue-600" />
          <span>My Profile</span>
        </button>
        <button
          type="button"
          onClick={() => void resetDemoWorkspace()}
          className="flex items-center gap-1 rounded px-1.5 py-0.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset chats</span>
        </button>
      </div>
    </aside>
  );
}

function ConversationRow({
  conversation,
  isSelected,
  nowMs,
  onSelect,
}: {
  conversation: Conversation;
  isSelected: boolean;
  nowMs: number;
  onSelect: () => void;
}) {
  const { state } = useHush();
  const msgs = state.messages[conversation.id] ?? [];
  const lastMsg = msgs[msgs.length - 1];
  const unreadCount = msgs.filter((m) => m.unread && m.status !== "scheduled").length;
  const hasScheduled = msgs.some((m) => m.status === "scheduled");

  const peerId =
    conversation.kind === "direct"
      ? conversation.participantIds.find((id) => id !== state.currentUserId)
      : undefined;
  const peer = peerId ? state.participants[peerId] : undefined;
  const showOnline =
    conversation.kind === "direct" &&
    conversation.privacy.shareOnlinePresence &&
    peer?.online;

  const countdown =
    conversation.kind === "room" && conversation.expiresAt
      ? formatCountdown(conversation.expiresAt, nowMs)
      : null;

  const previewText = useMemo(() => {
    if (conversation.roomStatus === "expired") return "Room self-destructed";
    if (!lastMsg) return conversation.subtitle ?? "No messages yet";
    if (lastMsg.microApp?.kind === "poll") return `Poll: ${lastMsg.microApp.question}`;
    if (lastMsg.microApp?.kind === "split")
      return `Split: ${lastMsg.microApp.description}`;
    if (lastMsg.microApp?.kind === "task")
      return `Checklist: ${lastMsg.microApp.title}`;
    if (!lastMsg.content && lastMsg.attachments?.some((a) => a.kind === "audio")) {
      return "Voice message";
    }
    return lastMsg.content.replace(/\*\*/g, "").replace(/`/g, "");
  }, [conversation.roomStatus, conversation.subtitle, lastMsg]);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors ${
        isSelected ? "bg-blue-50/90" : "bg-white hover:bg-slate-50"
      }`}
    >
      {/* Circular Avatar */}
      <div className="relative shrink-0">
        {conversation.kind === "room" ? (
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500 text-white">
            <Timer className="h-5 w-5" />
          </div>
        ) : conversation.kind === "group" ? (
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-[13px] font-semibold text-white">
            KS
          </div>
        ) : (
          <UserAvatar
            name={peer?.name ?? conversation.title}
            initials={peer?.avatarInitials ?? conversation.title.slice(0, 2)}
            color={peer?.avatarColor ?? "#2563EB"}
            image={peer?.avatarImage}
            sizeClass="h-11 w-11"
          />
        )}
        {showOnline && (
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-blue-500" />
        )}
      </div>

      {/* Text */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[14px] font-semibold text-slate-900">
            {conversation.title}
          </span>
          <span
            className={`shrink-0 text-[11px] ${
              unreadCount > 0 ? "font-semibold text-blue-600" : "text-slate-400"
            }`}
          >
            {lastMsg ? formatShortTime(lastMsg.createdAt) : ""}
          </span>
        </div>

        <div className="mt-0.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1 text-[12.5px] text-slate-500">
            {lastMsg?.silent && <BellOff className="h-3 w-3 shrink-0 text-amber-600" />}
            {hasScheduled && <Clock className="h-3 w-3 shrink-0 text-blue-500" />}
            <span className="truncate">{previewText}</span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {countdown && (
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                  countdown.expired
                    ? "bg-slate-200 text-slate-500"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {countdown.expired ? "Wiped" : countdown.label}
              </span>
            )}
            {unreadCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1.5 text-[11px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
