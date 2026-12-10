"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Briefcase,
  Eye,
  Keyboard,
  Lock,
  MapPin,
  Palette,
  Phone,
  ShieldCheck,
  Timer,
  Users,
  Video,
  X,
} from "lucide-react";
import { UserAvatar } from "@/components/UserAvatar";
import { useHush } from "@/context/HushContext";
import type { Conversation } from "@/types/hush";

interface ContextVaultDrawerProps {
  conversation: Conversation;
  onClose: () => void;
  onOpenSafetyModal: () => void;
  onOpenWallpaper: () => void;
}

export function ContextVaultDrawer({
  conversation,
  onClose,
  onOpenSafetyModal,
  onOpenWallpaper,
}: ContextVaultDrawerProps) {
  const { state, updatePrivacy } = useHush();

  const peerId =
    conversation.kind === "direct"
      ? conversation.participantIds.find((id) => id !== state.currentUserId)
      : undefined;
  const peer = peerId ? state.participants[peerId] : undefined;

  const privacyControls = [
    {
      key: "shareOnlinePresence" as const,
      label: "Share Online Status",
      desc: conversation.privacy.shareOnlinePresence
        ? "Visible to this chat"
        : "Hidden for this chat",
      icon: Eye,
      value: conversation.privacy.shareOnlinePresence,
    },
    {
      key: "sendTypingIndicators" as const,
      label: "Typing Indicator",
      desc: conversation.privacy.sendTypingIndicators
        ? "Shown while typing"
        : "Private while typing",
      icon: Keyboard,
      value: conversation.privacy.sendTypingIndicators,
    },
    {
      key: "sendReadReceipts" as const,
      label: "Read Receipts",
      desc: conversation.privacy.sendReadReceipts
        ? "Red & green status dots enabled"
        : "Delivered-only (read dots off)",
      icon: null,
      value: conversation.privacy.sendReadReceipts,
    },
  ];

  return (
    <aside className="flex h-full w-full flex-col border-l border-blue-100 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-blue-100 px-4 py-3">
        <div>
          <h2 className="text-[14.5px] font-semibold text-slate-900">Chat Info</h2>
          <p className="text-[11.5px] text-slate-500">
            Details, Wallpaper & Privacy
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Close drawer"
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto">
        {/* Contact / Group Overview */}
        <div className="flex flex-col items-center border-b border-slate-100 px-4 py-5 text-center">
          {conversation.kind === "room" ? (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm">
              <Timer className="h-7 w-7" />
            </div>
          ) : conversation.kind === "group" ? (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-lg font-bold text-white shadow-sm">
              KS
            </div>
          ) : (
            <UserAvatar
              name={peer?.name ?? conversation.title}
              initials={peer?.avatarInitials ?? conversation.title.slice(0, 2)}
              color={peer?.avatarColor ?? "#2563EB"}
              image={peer?.avatarImage}
              sizeClass="h-16 w-16 shadow-sm"
              textClass="text-lg"
            />
          )}

          <h3 className="mt-3 text-[15.5px] font-bold text-slate-900">
            {conversation.title}
          </h3>
          <p className="mt-0.5 text-[12px] text-slate-500">
            {peer
              ? peer.handle
              : conversation.subtitle ??
                `${conversation.participantIds.length} participants`}
          </p>

          {peer && (peer.location || peer.occupation) && (
            <div className="mt-2.5 flex flex-wrap justify-center gap-2 text-[11.5px] text-slate-600">
              {peer.occupation && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5">
                  <Briefcase className="h-3 w-3 text-blue-600" />
                  {peer.occupation}
                </span>
              )}
              {peer.location && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5">
                  <MapPin className="h-3 w-3 text-blue-600" />
                  {peer.location}
                </span>
              )}
            </div>
          )}

          {/* Quick Voice / Video Call Actions */}
          <div className="mt-4 flex w-full gap-2">
            <Link
              href={`/calls?mode=voice&conv=${encodeURIComponent(
                conversation.id
              )}&autostart=1`}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 py-2 text-[12px] font-semibold text-blue-700 hover:bg-blue-100"
            >
              <Phone className="h-3.5 w-3.5" />
              Voice
            </Link>
            <Link
              href={`/calls?mode=${
                conversation.kind === "direct" ? "video" : "group"
              }&conv=${encodeURIComponent(conversation.id)}&autostart=1`}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-[12px] font-semibold text-white hover:bg-blue-700"
            >
              <Video className="h-3.5 w-3.5" />
              {conversation.kind === "direct" ? "Video" : "Group Call"}
            </Link>
          </div>
        </div>

        {/* Chat Background Shortcut */}
        <div className="border-b border-slate-100 px-4 py-3.5">
          <button
            type="button"
            onClick={onOpenWallpaper}
            className="flex w-full items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2.5 text-left transition-colors hover:bg-blue-100/70"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
                <Palette className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-slate-900">
                  Chat Background
                </p>
                <p className="text-[11px] text-slate-500">
                  Set wallpaper or upload from device
                </p>
              </div>
            </div>
            <span className="text-[11.5px] font-semibold text-blue-700">
              Change
            </span>
          </button>
        </div>

        {/* Per-Chat Privacy Controls */}
        <div className="border-b border-slate-100 px-4 py-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-slate-500">
              <Lock className="h-3.5 w-3.5 text-blue-600" />
              Privacy Controls
            </span>
            <button
              type="button"
              onClick={onOpenSafetyModal}
              className="flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-100"
            >
              <ShieldCheck className="h-3 w-3" />
              {conversation.safetyVerified ? "Verified" : "Verify Code"}
            </button>
          </div>

          <div className="space-y-2">
            {privacyControls.map((ctrl) => {
              const Icon = ctrl.icon;
              return (
                <div
                  key={ctrl.key}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      {Icon ? (
                        <Icon className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      ) : (
                        <span className="flex shrink-0 items-center gap-0.5" aria-hidden="true">
                          <span className="h-2 w-2 rounded-full bg-red-500" />
                          <span className="h-2 w-2 rounded-full bg-green-500" />
                        </span>
                      )}
                      <span className="truncate text-[12.5px] font-medium text-slate-800">
                        {ctrl.label}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {ctrl.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={ctrl.value}
                    onClick={() =>
                      updatePrivacy(conversation.id, { [ctrl.key]: !ctrl.value })
                    }
                    className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                      ctrl.value ? "bg-blue-600" : "bg-slate-300"
                    }`}
                  >
                    <motion.span
                      layout
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow ${
                        ctrl.value ? "left-[18px]" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Members List (for Group & Hush Rooms) */}
        {conversation.kind !== "direct" && (
          <div className="px-4 py-3.5">
            <div className="mb-2.5 flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-slate-500">
              <Users className="h-3.5 w-3.5 text-blue-600" />
              <span>{conversation.participantIds.length} Participants</span>
            </div>
            <div className="space-y-2">
              {conversation.participantIds.map((pid) => {
                const member = state.participants[pid];
                if (!member) return null;
                return (
                  <div
                    key={pid}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2"
                  >
                    <UserAvatar
                      name={member.name}
                      initials={member.avatarInitials}
                      color={member.avatarColor}
                      image={member.avatarImage}
                      sizeClass="h-8 w-8"
                      textClass="text-[11px]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-slate-900">
                        {member.name}
                        {pid === state.currentUserId && (
                          <span className="ml-1 text-[11px] font-medium text-blue-600">
                            (You)
                          </span>
                        )}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {member.occupation || member.handle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
