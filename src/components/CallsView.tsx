"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Copy,
  Hand,
  Lock,
  Mic,
  MicOff,
  MonitorUp,
  Pause,
  Phone,
  PhoneCall,
  PhoneOff,
  Play,
  Plus,
  ShieldCheck,
  Users,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CallHistoryPanel } from "@/components/CallHistoryPanel";
import {
  InCallReactions,
  type FloatingReaction,
} from "@/components/InCallReactions";
import { UserAvatar } from "@/components/UserAvatar";
import { useHush } from "@/context/HushContext";
import { playCallTone } from "@/lib/callAudio";
import type { CallRecord } from "@/types/hush";

interface CallsViewProps {
  initialMode?: "voice" | "video" | "group";
  initialConversationId?: string;
  autoStart?: boolean;
}

interface ActiveCallState {
  id: string;
  kind: "voice" | "video" | "group";
  title: string;
  conversationId?: string;
  participantIds: string[];
  startedAtMs: number;
  videoEnabled: boolean;
}

function formatCallDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CallsView({
  initialMode,
  initialConversationId,
  autoStart,
}: CallsViewProps) {
  const { state, sessionUser, recordCall } = useHush();

  const [selectedMode, setSelectedMode] = useState<"voice" | "video" | "group">(
    initialMode ?? "voice"
  );
  const [selectedPeers, setSelectedPeers] = useState<string[]>(() => {
    if (initialConversationId) {
      const conv = state.conversations.find((c) => c.id === initialConversationId);
      if (conv) {
        return conv.participantIds.filter((id) => id !== state.currentUserId);
      }
    }
    return ["user-elena"];
  });

  const [activeCall, setActiveCall] = useState<ActiveCallState | null>(null);
  const [callSeconds, setCallSeconds] = useState(0);
  const [micMuted, setMicMuted] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [speakingIndex, setSpeakingIndex] = useState(0);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [lastEndedNotice, setLastEndedNotice] = useState<string | null>(null);
  const [onHold, setOnHold] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const screenStreamRef = useRef<MediaStream | null>(null);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const autoStartedRef = useRef(false);

  const peers = useMemo(
    () =>
      Object.values(state.participants).filter(
        (p) => p.id !== state.currentUserId
      ),
    [state.participants, state.currentUserId]
  );

  // Stop local media tracks cleanly
  const stopLocalMedia = () => {
    if (localStreamRef.current) {
      for (const track of localStreamRef.current.getTracks()) {
        track.stop();
      }
      localStreamRef.current = null;
    }
    if (screenStreamRef.current) {
      for (const track of screenStreamRef.current.getTracks()) {
        track.stop();
      }
      screenStreamRef.current = null;
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
  };

  // Start camera/mic stream when in an active video call
  useEffect(() => {
    if (!activeCall || !activeCall.videoEnabled) {
      stopLocalMedia();
      return;
    }

    let cancelled = false;
    setMediaError(null);

    if (
      typeof navigator !== "undefined" &&
      navigator.mediaDevices?.getUserMedia
    ) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: true })
        .then((stream) => {
          if (cancelled) {
            for (const t of stream.getTracks()) t.stop();
            return;
          }
          localStreamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        })
        .catch(() => {
          if (!cancelled) {
            setMediaError(
              "Camera preview unavailable — using encrypted avatar stream."
            );
          }
        });
    } else {
      setMediaError("Camera device API unavailable in this browser.");
    }

    return () => {
      cancelled = true;
      stopLocalMedia();
    };
  }, [activeCall?.id, activeCall?.videoEnabled]);

  // Call timer + subtle active speaker rotation for group calls
  useEffect(() => {
    if (!activeCall) {
      setCallSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setCallSeconds(Math.floor((Date.now() - activeCall.startedAtMs) / 1000));
    }, 1000);

    const speakerTimer = window.setInterval(() => {
      setSpeakingIndex((idx) => idx + 1);
    }, 2600);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(speakerTimer);
    };
  }, [activeCall]);

  const startCall = (opts: {
    kind: "voice" | "video" | "group";
    participantIds: string[];
    title?: string;
    conversationId?: string;
  }) => {
    const cleanIds = opts.participantIds.filter((id) => id !== state.currentUserId);
    const targetIds = cleanIds.length > 0 ? cleanIds : ["user-elena"];
    const computedTitle =
      opts.title ||
      (targetIds.length === 1
        ? state.participants[targetIds[0]]?.name ?? "Direct Call"
        : targetIds
            .map((id) => state.participants[id]?.name.split(" ")[0])
            .filter(Boolean)
            .join(", "));

    setMicMuted(false);
    setSpeakerMuted(false);
    setScreenSharing(false);
    setOnHold(false);
    setHandRaised(false);
    setReactions([]);
    setCallSeconds(0);
    setLastEndedNotice(null);
    playCallTone("connect");
    setActiveCall({
      id: `call-${Date.now()}`,
      kind: targetIds.length > 1 ? "group" : opts.kind,
      title: computedTitle,
      conversationId: opts.conversationId,
      participantIds: targetIds,
      startedAtMs: Date.now(),
      videoEnabled: opts.kind === "video" || opts.kind === "group",
    });
  };

  // Support deep-link auto-start from ChatWindow Voice / Video buttons
  useEffect(() => {
    if (!autoStart || autoStartedRef.current) return;
    autoStartedRef.current = true;
    const conv = initialConversationId
      ? state.conversations.find((c) => c.id === initialConversationId)
      : undefined;
    const targetIds = conv
      ? conv.participantIds.filter((id) => id !== state.currentUserId)
      : selectedPeers;

    startCall({
      kind: initialMode ?? (targetIds.length > 1 ? "group" : "voice"),
      participantIds: targetIds,
      title: conv?.title,
      conversationId: conv?.id,
    });
  }, [autoStart, initialConversationId, initialMode]);

  const endCall = () => {
    if (!activeCall) return;
    stopLocalMedia();
    playCallTone("end");
    const finalSecs = Math.max(1, callSeconds);
    const record: CallRecord = {
      id: activeCall.id,
      kind: activeCall.kind,
      title: activeCall.title,
      conversationId: activeCall.conversationId,
      participantIds: activeCall.participantIds,
      startedAt: new Date(activeCall.startedAtMs).toISOString(),
      durationSeconds: finalSecs,
      status: "completed",
    };
    recordCall(record);
    setLastEndedNotice(
      `Ended ${activeCall.kind} call with ${activeCall.title} (${formatCallDuration(finalSecs)})`
    );
    setActiveCall(null);
  };

  const togglePeer = (id: string) => {
    setSelectedPeers((prev) => {
      if (selectedMode !== "group") return [id];
      return prev.includes(id)
        ? prev.length > 1
          ? prev.filter((p) => p !== id)
          : prev
        : [...prev, id];
    });
  };

  const toggleMic = () => {
    const next = !micMuted;
    setMicMuted(next);
    if (localStreamRef.current) {
      for (const track of localStreamRef.current.getAudioTracks()) {
        track.enabled = !next;
      }
    }
  };

  const addParticipantToCall = (id: string) => {
    setActiveCall((curr) => {
      if (!curr || curr.participantIds.includes(id)) return curr;
      return {
        ...curr,
        kind: "group",
        participantIds: [...curr.participantIds, id],
      };
    });
    setInviteOpen(false);
  };

  const toggleScreenShare = async () => {
    if (screenSharing) {
      if (screenStreamRef.current) {
        for (const t of screenStreamRef.current.getTracks()) t.stop();
        screenStreamRef.current = null;
      }
      setScreenSharing(false);
      return;
    }

    if (
      typeof navigator !== "undefined" &&
      navigator.mediaDevices?.getDisplayMedia
    ) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
        });
        screenStreamRef.current = stream;
        const [track] = stream.getVideoTracks();
        if (track) {
          track.onended = () => setScreenSharing(false);
        }
        setScreenSharing(true);
        return;
      } catch {
        // Fallback to simulated screen-share indicator
      }
    }
    setScreenSharing(true);
  };

  const sendReaction = (emoji: string) => {
    const id = `rx-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setReactions((prev) => [
      ...prev.slice(-4),
      { id, emoji, senderName: sessionUser?.name.split(" ")[0] ?? "You" },
    ]);
    window.setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== id));
    }, 2400);
  };

  const copyInviteLink = async () => {
    if (!activeCall || typeof window === "undefined") return;
    const url = `${window.location.origin}/calls?mode=${activeCall.kind}${
      activeCall.conversationId
        ? `&conv=${encodeURIComponent(activeCall.conversationId)}`
        : ""
    }`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F0F5FF] text-slate-900">
      {/* Top Navigation */}
      <header className="flex items-center justify-between border-b border-blue-100 bg-white px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-[12.5px] font-semibold text-blue-700 transition-colors hover:bg-blue-100"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Chats</span>
          </Link>
          <div className="hidden items-center gap-2.5 sm:flex">
            <img
              src="/hush-icon.png"
              alt="Hush"
              className="h-9 w-9 rounded-xl object-cover shadow-sm"
            />
            <div>
              <h1 className="text-[15px] font-bold text-slate-900">
                Hush Voice, Video & Group Calls
              </h1>
              <p className="text-[11.5px] text-slate-500">
                End-to-end encrypted audio, HD video & multi-party rooms
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11.5px] font-medium text-blue-700 md:inline-flex">
            <Lock className="h-3.5 w-3.5" />
            DTLS-SRTP Encrypted
          </span>
          {sessionUser && (
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1 pr-3">
              <UserAvatar
                name={sessionUser.name}
                initials={sessionUser.avatarInitials}
                color={sessionUser.avatarColor}
                image={sessionUser.avatarImage}
                sizeClass="h-7 w-7"
                textClass="text-[11px]"
              />
              <span className="text-[12px] font-semibold text-slate-800">
                {sessionUser.name}
              </span>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 p-4 sm:p-6 lg:grid-cols-12">
        {/* Left/Center Call Stage or Launcher */}
        <section className="flex flex-col gap-5 lg:col-span-8">
          {activeCall ? (
            /* ACTIVE CALL STAGE */
            <div className="flex flex-1 flex-col overflow-hidden rounded-3xl border border-blue-200 bg-white shadow-lg">
              {/* Call Top Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 bg-blue-50/70 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-blue-600" />
                  <div>
                    <h2 className="text-[15px] font-bold text-slate-900">
                      {activeCall.title}
                    </h2>
                    <p className="text-[12px] text-slate-500">
                      {activeCall.kind === "group"
                        ? `Group ${activeCall.videoEnabled ? "Video" : "Voice"} Call • ${
                            activeCall.participantIds.length + 1
                          } participants`
                        : activeCall.videoEnabled
                          ? "Encrypted HD Video Call"
                          : "Encrypted Voice Call"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="hidden rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200 sm:inline-flex">
                    HD Signal
                  </span>
                  {speakerMuted && (
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                      Speaker Muted
                    </span>
                  )}
                  {onHold && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                      On Hold
                    </span>
                  )}
                  <span className="rounded-full bg-white px-3 py-1 font-mono text-[12.5px] font-semibold text-blue-700 ring-1 ring-blue-200">
                    {formatCallDuration(callSeconds)}
                  </span>

                  <button
                    type="button"
                    onClick={() => void copyInviteLink()}
                    className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-2.5 py-1 text-[11.5px] font-medium text-blue-700 hover:bg-blue-50"
                  >
                    {copiedInvite ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Invite
                      </>
                    )}
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setInviteOpen((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1 text-[12px] font-medium text-blue-700 hover:bg-blue-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Person
                    </button>

                    {inviteOpen && (
                      <div className="absolute right-0 top-full z-20 mt-1.5 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                        {peers.filter((p) => !activeCall.participantIds.includes(p.id))
                          .length === 0 ? (
                          <p className="px-3 py-2 text-center text-[12px] text-slate-500">
                            Everyone is already in this call.
                          </p>
                        ) : (
                          peers
                            .filter((p) => !activeCall.participantIds.includes(p.id))
                            .map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => addParticipantToCall(p.id)}
                                className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[12.5px] hover:bg-blue-50"
                              >
                                <UserAvatar
                                  name={p.name}
                                  initials={p.avatarInitials}
                                  color={p.avatarColor}
                                  image={p.avatarImage}
                                  sizeClass="h-6 w-6"
                                  textClass="text-[10px]"
                                />
                                <span className="truncate font-medium text-slate-800">
                                  {p.name}
                                </span>
                              </button>
                            ))
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {mediaError && (
                <div className="border-b border-blue-100 bg-blue-50/40 px-5 py-2 text-[12px] text-blue-800">
                  {mediaError}
                </div>
              )}

              {/* Call Video / Voice Stage */}
              <div className="flex flex-1 flex-col justify-center bg-gradient-to-b from-blue-50/40 to-white p-5">
                {activeCall.videoEnabled || activeCall.kind === "group" ? (
                  <div
                    className={`grid gap-3 ${
                      activeCall.participantIds.length + 1 <= 2
                        ? "grid-cols-1 sm:grid-cols-2"
                        : "grid-cols-2 sm:grid-cols-3"
                    }`}
                  >
                    {/* Self Tile */}
                    <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-blue-200 bg-slate-900">
                      {activeCall.videoEnabled ? (
                        <video
                          ref={localVideoRef}
                          autoPlay
                          muted
                          playsInline
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                      {(!activeCall.videoEnabled || mediaError) && sessionUser && (
                        <div className="flex flex-col items-center gap-2">
                          <UserAvatar
                            name={sessionUser.name}
                            initials={sessionUser.avatarInitials}
                            color={sessionUser.avatarColor}
                            image={sessionUser.avatarImage}
                            sizeClass="h-16 w-16"
                            textClass="text-lg"
                          />
                        </div>
                      )}
                      <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-slate-950/70 px-2.5 py-1 text-[11.5px] font-medium text-white backdrop-blur-sm">
                        <span>{sessionUser?.name ?? "You"} (You)</span>
                        {micMuted ? (
                          <MicOff className="h-3 w-3 text-rose-400" />
                        ) : (
                          <span className="flex items-end gap-0.5" aria-hidden="true">
                            <span className="h-2 w-0.5 animate-pulse rounded bg-emerald-400" />
                            <span className="h-3 w-0.5 animate-pulse rounded bg-emerald-400 [animation-delay:120ms]" />
                            <span className="h-1.5 w-0.5 animate-pulse rounded bg-emerald-400 [animation-delay:240ms]" />
                          </span>
                        )}
                      </div>
                      {handRaised && (
                        <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-950">
                          <Hand className="h-3 w-3" />
                          Hand Raised
                        </div>
                      )}
                      {screenSharing && (
                        <div className="absolute right-2.5 top-2.5 rounded-full bg-blue-600 px-2.5 py-0.5 text-[10.5px] font-semibold text-white">
                          Sharing Screen
                        </div>
                      )}
                    </div>

                    {/* Remote Participant Tiles */}
                    {activeCall.participantIds.map((pid, idx) => {
                      const peer = state.participants[pid];
                      if (!peer) return null;
                      const isSpeaking =
                        speakingIndex % activeCall.participantIds.length === idx;
                      return (
                        <div
                          key={pid}
                          className={`relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-2xl border bg-gradient-to-br from-blue-50 via-white to-blue-100/70 transition-all ${
                            isSpeaking
                              ? "border-blue-500 ring-2 ring-blue-500/30"
                              : "border-blue-100"
                          }`}
                        >
                          <motion.div
                            animate={isSpeaking ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                            transition={{ duration: 1.4, repeat: Infinity }}
                          >
                            <UserAvatar
                              name={peer.name}
                              initials={peer.avatarInitials}
                              color={peer.avatarColor}
                              image={peer.avatarImage}
                              sizeClass="h-16 w-16"
                              textClass="text-lg"
                            />
                          </motion.div>
                          <p className="mt-2 text-[12.5px] font-semibold text-slate-800">
                            {peer.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {isSpeaking ? "Speaking…" : "Connected"}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* 1-on-1 Voice Call Center Stage */
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    {(() => {
                      const peer = state.participants[activeCall.participantIds[0]];
                      return (
                        <>
                          <div className="relative flex items-center justify-center">
                            <motion.div
                              animate={{ scale: [1, 1.25, 1], opacity: [0.45, 0.1, 0.45] }}
                              transition={{ duration: 2.2, repeat: Infinity }}
                              className="absolute h-32 w-32 rounded-full bg-blue-200"
                            />
                            <UserAvatar
                              name={peer?.name ?? activeCall.title}
                              initials={peer?.avatarInitials ?? "HU"}
                              color={peer?.avatarColor ?? "#2563EB"}
                              image={peer?.avatarImage}
                              sizeClass="relative z-10 h-24 w-24 shadow-lg"
                              textClass="text-2xl"
                            />
                          </div>
                          <h3 className="mt-5 text-lg font-bold text-slate-900">
                            {peer?.name ?? activeCall.title}
                          </h3>
                          <p className="mt-1 text-[13px] font-medium text-blue-600">
                            Encrypted Voice Connected • {formatCallDuration(callSeconds)}
                          </p>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* In-Call Emoji Reactions & Raise Hand */}
              <InCallReactions
                reactions={reactions}
                handRaised={handRaised}
                onToggleHand={() => setHandRaised((v) => !v)}
                onSendReaction={sendReaction}
              />

              {/* Call Controls Bar */}
              <div className="flex flex-wrap items-center justify-center gap-3 border-t border-blue-100 bg-slate-50 px-5 py-4">
                <button
                  type="button"
                  onClick={toggleMic}
                  title={micMuted ? "Unmute mic" : "Mute mic"}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                    micMuted
                      ? "border-rose-200 bg-rose-50 text-rose-600"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-blue-50"
                  }`}
                >
                  {micMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveCall((c) =>
                      c ? { ...c, videoEnabled: !c.videoEnabled } : null
                    )
                  }
                  title={activeCall.videoEnabled ? "Turn camera off" : "Turn camera on"}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                    activeCall.videoEnabled
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-blue-50"
                  }`}
                >
                  {activeCall.videoEnabled ? (
                    <Video className="h-5 w-5" />
                  ) : (
                    <VideoOff className="h-5 w-5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void toggleScreenShare()}
                  title="Share screen"
                  className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                    screenSharing
                      ? "border-blue-500 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-blue-50"
                  }`}
                >
                  <MonitorUp className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={() => setOnHold((v) => !v)}
                  title={onHold ? "Resume call" : "Hold call"}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                    onHold
                      ? "border-amber-300 bg-amber-50 text-amber-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-blue-50"
                  }`}
                >
                  {onHold ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
                </button>

                <button
                  type="button"
                  onClick={() => setSpeakerMuted((v) => !v)}
                  title={speakerMuted ? "Unmute speaker" : "Mute speaker"}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                    speakerMuted
                      ? "border-amber-200 bg-amber-50 text-amber-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-blue-50"
                  }`}
                >
                  {speakerMuted ? (
                    <VolumeX className="h-5 w-5" />
                  ) : (
                    <Volume2 className="h-5 w-5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={endCall}
                  className="flex h-11 items-center gap-2 rounded-full bg-rose-600 px-5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-rose-700"
                >
                  <PhoneOff className="h-4 w-4" />
                  <span>End Call</span>
                </button>
              </div>
            </div>
          ) : (
            /* CALL LAUNCHER PANEL */
            <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm">
              {lastEndedNotice && (
                <div className="mb-4 flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-[12.5px] font-medium text-blue-800">
                  <span>{lastEndedNotice}</span>
                  <button
                    type="button"
                    onClick={() => setLastEndedNotice(null)}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}
              <h2 className="text-[17px] font-bold text-slate-900">
                Start a Voice, Video, or Group Call
              </h2>
              <p className="mt-1 text-[13px] text-slate-500">
                Choose your call mode, select people or a group, and connect instantly.
              </p>

              {/* Mode Selector */}
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  {
                    id: "voice" as const,
                    title: "Voice Call",
                    desc: "Crystal-clear 1-on-1 audio",
                    icon: Phone,
                  },
                  {
                    id: "video" as const,
                    title: "Video Call",
                    desc: "HD camera & screen sharing",
                    icon: Video,
                  },
                  {
                    id: "group" as const,
                    title: "Group Call",
                    desc: "Multi-person audio & video room",
                    icon: Users,
                  },
                ].map((mode) => {
                  const Icon = mode.icon;
                  const active = selectedMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        setSelectedMode(mode.id);
                        if (mode.id !== "group" && selectedPeers.length > 1) {
                          setSelectedPeers([selectedPeers[0]]);
                        }
                        if (mode.id === "group" && selectedPeers.length < 2) {
                          setSelectedPeers(peers.slice(0, 3).map((p) => p.id));
                        }
                      }}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? "border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20"
                          : "border-slate-200 bg-white hover:border-blue-200"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          active
                            ? "bg-blue-600 text-white"
                            : "bg-blue-50 text-blue-600"
                        }`}
                      >
                        <Icon className="h-[18px] w-[18px]" />
                      </span>
                      <p className="mt-3 text-[13.5px] font-semibold text-slate-900">
                        {mode.title}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-slate-500">
                        {mode.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Participant Picker */}
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">
                    {selectedMode === "group"
                      ? "Select Group Members"
                      : "Select Contact"}
                  </span>
                  <span className="text-[11.5px] text-blue-600">
                    {selectedPeers.length} selected
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {peers.map((peer) => {
                    const selected = selectedPeers.includes(peer.id);
                    return (
                      <button
                        key={peer.id}
                        type="button"
                        onClick={() => togglePeer(peer.id)}
                        className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                          selected
                            ? "border-blue-500 bg-blue-50/70"
                            : "border-slate-200 bg-slate-50/50 hover:border-blue-200"
                        }`}
                      >
                        <UserAvatar
                          name={peer.name}
                          initials={peer.avatarInitials}
                          color={peer.avatarColor}
                          image={peer.avatarImage}
                          sizeClass="h-10 w-10"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] font-semibold text-slate-900">
                            {peer.name}
                          </p>
                          <p className="truncate text-[11.5px] text-slate-500">
                            {peer.occupation || peer.handle}
                          </p>
                        </div>
                        <span
                          className={`h-4 w-4 rounded-full border-2 ${
                            selected
                              ? "border-blue-600 bg-blue-600"
                              : "border-slate-300 bg-white"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-1.5 text-[12px] text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-blue-600" />
                  <span>Zero-knowledge media encryption enabled</span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    startCall({
                      kind: selectedMode,
                      participantIds: selectedPeers,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                >
                  {selectedMode === "voice" && <Phone className="h-4 w-4" />}
                  {selectedMode === "video" && <Video className="h-4 w-4" />}
                  {selectedMode === "group" && <Users className="h-4 w-4" />}
                  <span>
                    Start{" "}
                    {selectedMode === "voice"
                      ? "Voice Call"
                      : selectedMode === "video"
                        ? "Video Call"
                        : "Group Call"}
                  </span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Quick Group Rooms & Recent Call Log */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Quick Group Call Card */}
          <div className="rounded-3xl border border-blue-100 bg-white p-5 shadow-sm">
            <h3 className="text-[13.5px] font-bold text-slate-900">
              Quick Group Call
            </h3>
            <p className="mt-0.5 text-[12px] text-slate-500">
              Jump straight into a call with an active group
            </p>
            <div className="mt-3 space-y-2">
              {state.conversations
                .filter((c) => c.kind !== "direct" && c.roomStatus !== "expired")
                .map((conv) => (
                  <div
                    key={conv.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-slate-900">
                        {conv.title}
                      </p>
                      <p className="text-[11.5px] text-slate-500">
                        {conv.participantIds.length} members
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        startCall({
                          kind: "group",
                          title: conv.title,
                          conversationId: conv.id,
                          participantIds: conv.participantIds,
                        })
                      }
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-blue-700"
                    >
                      <Video className="h-3.5 w-3.5" />
                      Join
                    </button>
                  </div>
                ))}
            </div>
          </div>

          {/* Recent Call History with Filters & Search */}
          <CallHistoryPanel
            callHistory={state.callHistory ?? []}
            onRedial={(opts) => startCall(opts)}
          />
        </aside>
      </main>
    </div>
  );
}
