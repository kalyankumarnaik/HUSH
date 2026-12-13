"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  buildEncryptionMeta,
  buildThreadHash,
  formatSafetyFingerprint,
} from "@/lib/crypto";
import { HushRealtimeClient } from "@/lib/realtime";
import { createSeedWorkspace } from "@/lib/seedData";
import {
  hydrateWorkspaceAsync,
  loadWorkspaceSync,
  persistWorkspace,
  resetWorkspaceStorage,
} from "@/lib/storage";
import type {
  AuthUser,
  CallRecord,
  ChatBackground,
  Conversation,
  FocusMode,
  HushWorkspaceState,
  InlineMicroApp,
  MediaAttachment,
  Message,
  Participant,
  PrivacySettings,
  RoomDuration,
  SidebarTab,
} from "@/types/hush";

interface SendMessageInput {
  conversationId: string;
  content: string;
  silent?: boolean;
  scheduledFor?: string;
  microApp?: InlineMicroApp;
  attachments?: MediaAttachment[];
}

interface CreateRoomInput {
  title: string;
  subtitle?: string;
  duration: RoomDuration;
  participantIds: string[];
}

interface RegisterInput {
  name: string;
  handle: string;
  email: string;
  phone?: string;
  location?: string;
  birthday?: string;
  pronouns?: string;
  occupation?: string;
  bio?: string;
  password: string;
  avatarColor?: string;
  avatarImage?: string;
  statusMessage?: string;
}

interface UpdateProfileInput {
  name?: string;
  handle?: string;
  phone?: string;
  location?: string;
  birthday?: string;
  pronouns?: string;
  occupation?: string;
  bio?: string;
  statusMessage?: string;
  avatarColor?: string;
  avatarImage?: string;
  currentPassword?: string;
  newPassword?: string;
}

interface HushContextValue {
  state: HushWorkspaceState;
  sessionUser: AuthUser | null;
  authReady: boolean;
  hydrated: boolean;
  nowMs: number;
  selectedConversation: Conversation | undefined;
  selectedMessages: Message[];
  register: (input: RegisterInput) => Promise<{ error?: string }>;
  login: (identifier: string, password: string) => Promise<{ error?: string }>;
  loginDemo: () => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (patch: UpdateProfileInput) => Promise<{ error?: string }>;
  startDirectChat: (contact: {
    id: string;
    name: string;
    handle: string;
    avatarInitials: string;
    avatarColor: string;
    statusMessage?: string;
    publicKeyFingerprint: string;
  }) => Conversation;
  setFocusMode: (mode: FocusMode) => void;
  setActiveTab: (tab: SidebarTab) => void;
  selectConversation: (conversationId: string) => void;
  sendMessage: (input: SendMessageInput) => Message | null;
  deliverScheduledNow: (conversationId: string, messageId: string) => void;
  cancelScheduledMessage: (conversationId: string, messageId: string) => void;
  toggleDigestActionItem: (actionId: string) => void;
  sendThreadReply: (params: {
    conversationId: string;
    messageId: string;
    content: string;
    silent?: boolean;
  }) => void;
  votePoll: (conversationId: string, messageId: string, optionId: string) => void;
  toggleSplitSettled: (
    conversationId: string,
    messageId: string,
    participantId: string
  ) => void;
  toggleTaskItem: (conversationId: string, messageId: string, itemId: string) => void;
  addTaskItem: (conversationId: string, messageId: string, text: string) => void;
  updatePrivacy: (conversationId: string, patch: Partial<PrivacySettings>) => void;
  setSafetyVerified: (conversationId: string, verified: boolean) => void;
  createHushRoom: (input: CreateRoomInput) => Conversation;
  expireRoomNow: (conversationId: string) => void;
  markConversationRead: (conversationId: string) => void;
  toggleMessageRead: (conversationId: string, messageId: string) => void;
  setConversationBackground: (conversationId: string, bg: ChatBackground) => void;
  setDefaultChatBackground: (bg: ChatBackground) => void;
  recordCall: (record: CallRecord) => void;
  resetDemoWorkspace: () => Promise<void>;
}

const HushContext = createContext<HushContextValue | null>(null);

const DURATION_MS: Record<RoomDuration, number> = {
  "1 hour": 3_600_000,
  "24 hours": 86_400_000,
  "7 days": 7 * 86_400_000,
};

function mergeAuthUserIntoWorkspace(
  workspace: HushWorkspaceState,
  user: AuthUser
): HushWorkspaceState {
  const existingSelf = workspace.participants[user.id];
  const updatedSelf: Participant = {
    ...existingSelf,
    id: user.id,
    name: user.name,
    handle: user.handle,
    email: user.email,
    phone: user.phone,
    location: user.location,
    birthday: user.birthday,
    pronouns: user.pronouns,
    occupation: user.occupation,
    bio: user.bio,
    statusMessage: user.statusMessage,
    avatarInitials: user.avatarInitials,
    avatarColor: user.avatarColor,
    avatarImage: user.avatarImage,
    role: user.occupation || "You",
    online: true,
    publicKeyFingerprint: user.publicKeyFingerprint,
  };

  return {
    ...workspace,
    currentUserId: user.id,
    participants: {
      ...workspace.participants,
      [user.id]: updatedSelf,
    },
  };
}

export function HushProvider({ children }: { children: React.ReactNode }) {
  const [sessionUser, setSessionUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [state, setState] = useState<HushWorkspaceState>(() => createSeedWorkspace());
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const realtimeRef = useRef<HushRealtimeClient | null>(null);

  const hydrateForUser = useCallback(async (user: AuthUser) => {
    const syncLoaded = mergeAuthUserIntoWorkspace(loadWorkspaceSync(user), user);
    setState(syncLoaded);
    setHydrated(true);

    const idbLoaded = mergeAuthUserIntoWorkspace(
      await hydrateWorkspaceAsync(user),
      user
    );
    setState(idbLoaded);
  }, []);

  // Load authenticated session on mount
  useEffect(() => {
    let active = true;
    void fetch("/api/auth/session")
      .then((res) => res.json())
      .then(async (data: { user?: AuthUser | null }) => {
        if (!active) return;
        const user = data.user ?? null;
        setSessionUser(user);
        if (user) {
          await hydrateForUser(user);
        }
        if (active) setAuthReady(true);
      })
      .catch(() => {
        if (active) setAuthReady(true);
      });
    return () => {
      active = false;
    };
  }, [hydrateForUser]);

  // Persist every update after initial hydration
  useEffect(() => {
    if (!hydrated || !sessionUser) return;
    persistWorkspace(state);
  }, [state, hydrated, sessionUser]);

  // Live 1-second clock for room countdowns, scheduled delivery, and auto-wipe
  useEffect(() => {
    const interval = window.setInterval(() => {
      const currentNow = Date.now();
      setNowMs(currentNow);

      setState((prev) => {
        let changed = false;
        const nextConversations = prev.conversations.map((conv) => {
          if (
            conv.kind === "room" &&
            conv.roomStatus !== "expired" &&
            conv.expiresAt &&
            new Date(conv.expiresAt).getTime() <= currentNow
          ) {
            changed = true;
            return {
              ...conv,
              roomStatus: "expired" as const,
              wipedAt: new Date(currentNow).toISOString(),
            };
          }
          return conv;
        });

        const nextMessages: Record<string, Message[]> = { ...prev.messages };
        for (const conv of nextConversations) {
          if (conv.kind === "room" && conv.roomStatus === "expired") {
            if ((nextMessages[conv.id]?.length ?? 0) > 0) {
              changed = true;
              nextMessages[conv.id] = [];
            }
          }
        }

        for (const [convId, msgs] of Object.entries(nextMessages)) {
          let convMsgsChanged = false;
          const updatedMsgs = msgs.map((m) => {
            if (
              m.status === "scheduled" &&
              m.scheduledFor &&
              new Date(m.scheduledFor).getTime() <= currentNow
            ) {
              convMsgsChanged = true;
              changed = true;
              return {
                ...m,
                status: "delivered" as const,
                deliveredAt: new Date(currentNow).toISOString(),
                createdAt: new Date(currentNow).toISOString(),
              };
            }
            return m;
          });
          if (convMsgsChanged) {
            nextMessages[convId] = updatedMsgs;
          }
        }

        if (!changed) return prev;
        return {
          ...prev,
          conversations: nextConversations,
          messages: nextMessages,
          lastSyncedAt: new Date(currentNow).toISOString(),
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  // Connect real-time event abstraction
  useEffect(() => {
    const client = new HushRealtimeClient();
    realtimeRef.current = client;
    client.connect();

    const unsubscribe = client.subscribe((event) => {
      setState((prev) => {
        if (event.type === "message:new") {
          const existing = prev.messages[event.conversationId] ?? [];
          if (existing.some((m) => m.id === event.message.id)) return prev;
          const isCurrentlyOpen = event.conversationId === prev.selectedConversationId;
          const incomingMsg: Message = isCurrentlyOpen
            ? { ...event.message, unread: false, status: "read" }
            : { ...event.message, unread: true, status: "delivered" };
          return {
            ...prev,
            messages: {
              ...prev.messages,
              [event.conversationId]: [...existing, incomingMsg],
            },
            lastSyncedAt: new Date().toISOString(),
          };
        }

        if (event.type === "read:receipt") {
          const conv = prev.conversations.find((c) => c.id === event.conversationId);
          if (!conv?.privacy.sendReadReceipts) return prev;
          const existing = prev.messages[event.conversationId] ?? [];
          return {
            ...prev,
            messages: {
              ...prev.messages,
              [event.conversationId]: existing.map((m) =>
                m.senderId === prev.currentUserId && m.status !== "scheduled"
                  ? { ...m, status: "read" as const }
                  : m
              ),
            },
            lastSyncedAt: new Date().toISOString(),
          };
        }

        if (event.type === "typing:update") {
          return {
            ...prev,
            conversations: prev.conversations.map((c) =>
              c.id === event.conversationId
                ? { ...c, typingParticipantIds: event.participantIds }
                : c
            ),
          };
        }

        if (event.type === "microapp:update") {
          const msgs = prev.messages[event.conversationId] ?? [];
          return {
            ...prev,
            messages: {
              ...prev.messages,
              [event.conversationId]: msgs.map((m) =>
                m.id === event.messageId ? { ...m, microApp: event.microApp } : m
              ),
            },
          };
        }

        if (event.type === "thread:reply") {
          const msgs = prev.messages[event.conversationId] ?? [];
          return {
            ...prev,
            messages: {
              ...prev.messages,
              [event.conversationId]: msgs.map((m) =>
                m.id === event.messageId &&
                !m.threadReplies.some((r) => r.id === event.reply.id)
                  ? { ...m, threadReplies: [...m.threadReplies, event.reply] }
                  : m
              ),
            },
          };
        }

        return prev;
      });
    });

    return () => {
      unsubscribe();
      client.disconnect();
    };
  }, []);

  const register = useCallback(
    async (input: RegisterInput): Promise<{ error?: string }> => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as { user?: AuthUser; error?: string };
        if (!res.ok || !data.user) {
          return { error: data.error ?? "Unable to create account." };
        }
        setSessionUser(data.user);
        await hydrateForUser(data.user);
        return {};
      } catch {
        return { error: "Network error while creating account." };
      }
    },
    [hydrateForUser]
  );

  const login = useCallback(
    async (identifier: string, password: string): Promise<{ error?: string }> => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier, password }),
        });
        const data = (await res.json()) as { user?: AuthUser; error?: string };
        if (!res.ok || !data.user) {
          return { error: data.error ?? "Invalid credentials." };
        }
        setSessionUser(data.user);
        await hydrateForUser(data.user);
        return {};
      } catch {
        return { error: "Network error while signing in." };
      }
    },
    [hydrateForUser]
  );

  const loginDemo = useCallback(async () => {
    return login("kalyan@hush.app", "hushdemo123");
  }, [login]);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear local session regardless
    }
    setSessionUser(null);
    setHydrated(false);
  }, []);

  const updateProfile = useCallback(
    async (patch: UpdateProfileInput): Promise<{ error?: string }> => {
      try {
        const res = await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = (await res.json()) as { user?: AuthUser; error?: string };
        if (!res.ok || !data.user) {
          return { error: data.error ?? "Unable to update profile." };
        }
        const updatedUser = data.user;
        setSessionUser(updatedUser);
        setState((prev) => mergeAuthUserIntoWorkspace(prev, updatedUser));
        return {};
      } catch {
        return { error: "Network error while saving profile." };
      }
    },
    []
  );

  const startDirectChat = useCallback(
    (contact: {
      id: string;
      name: string;
      handle: string;
      avatarInitials: string;
      avatarColor: string;
      statusMessage?: string;
      publicKeyFingerprint: string;
    }): Conversation => {
      const existing = state.conversations.find(
        (c) => c.kind === "direct" && c.participantIds.includes(contact.id)
      );
      if (existing) {
        setState((prev) => ({ ...prev, selectedConversationId: existing.id }));
        return existing;
      }

      const convId = `dm-${contact.id}`;
      const newConv: Conversation = {
        id: convId,
        kind: "direct",
        title: contact.name,
        subtitle: contact.statusMessage || contact.handle,
        participantIds: [state.currentUserId, contact.id],
        privacy: {
          shareOnlinePresence: true,
          sendTypingIndicators: true,
          sendReadReceipts: true,
        },
        safetyFingerprint: formatSafetyFingerprint(`${state.currentUserId}:${contact.id}`),
        safetyVerified: true,
      };

      const participantRecord: Participant = {
        id: contact.id,
        name: contact.name,
        handle: contact.handle,
        avatarInitials: contact.avatarInitials,
        avatarColor: contact.avatarColor,
        statusMessage: contact.statusMessage,
        online: true,
        publicKeyFingerprint: contact.publicKeyFingerprint,
      };

      setState((prev) => ({
        ...prev,
        selectedConversationId: convId,
        participants: {
          ...prev.participants,
          [contact.id]: prev.participants[contact.id] ?? participantRecord,
        },
        conversations: [newConv, ...prev.conversations],
        messages: {
          ...prev.messages,
          [convId]: prev.messages[convId] ?? [],
        },
        lastSyncedAt: new Date().toISOString(),
      }));

      return newConv;
    },
    [state.conversations, state.currentUserId]
  );

  const setFocusMode = useCallback((focusMode: FocusMode) => {
    setState((prev) => ({ ...prev, focusMode }));
  }, []);

  const setActiveTab = useCallback((activeTab: SidebarTab) => {
    setState((prev) => ({ ...prev, activeTab }));
  }, []);

  const selectConversation = useCallback((selectedConversationId: string) => {
    setState((prev) => {
      const conv = prev.conversations.find((c) => c.id === selectedConversationId);
      const msgs = prev.messages[selectedConversationId] ?? [];
      const markRead = Boolean(conv?.privacy.sendReadReceipts);
      return {
        ...prev,
        selectedConversationId,
        messages: {
          ...prev.messages,
          [selectedConversationId]: msgs.map((m) =>
            m.senderId !== prev.currentUserId && m.unread
              ? {
                  ...m,
                  unread: false,
                  status: markRead && m.status !== "scheduled" ? ("read" as const) : m.status,
                }
              : m
          ),
        },
      };
    });
  }, []);

  const sendMessage = useCallback(
    (input: SendMessageInput): Message | null => {
      const conv = state.conversations.find((c) => c.id === input.conversationId);
      if (!conv || conv.roomStatus === "expired") return null;

      const createdAt = new Date().toISOString();
      const isScheduled = Boolean(input.scheduledFor);
      const isSilent = Boolean(input.silent) || state.focusMode === "stealth";

      const newMessage: Message = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        conversationId: input.conversationId,
        senderId: state.currentUserId,
        content: input.content,
        createdAt,
        deliveredAt: isScheduled ? undefined : createdAt,
        scheduledFor: input.scheduledFor,
        status: isScheduled
          ? "scheduled"
          : conv.privacy.sendReadReceipts
            ? "delivered"
            : "sent",
        silent: isSilent,
        unread: false,
        microApp: input.microApp,
        attachments: input.attachments,
        threadReplies: [],
        encryptionMeta: buildEncryptionMeta(
          input.conversationId,
          state.currentUserId,
          input.content || input.microApp?.kind || "encrypted-payload",
          createdAt,
          conv.safetyVerified
        ),
      };

      setState((prev) => ({
        ...prev,
        messages: {
          ...prev.messages,
          [input.conversationId]: [
            ...(prev.messages[input.conversationId] ?? []).map((m) =>
              m.senderId !== prev.currentUserId && m.unread
                ? {
                    ...m,
                    unread: false,
                    status:
                      conv.privacy.sendReadReceipts && m.status !== "scheduled"
                        ? ("read" as const)
                        : m.status,
                  }
                : m
            ),
            newMessage,
          ],
        },
        lastSyncedAt: createdAt,
      }));

      void realtimeRef.current?.syncMessageToServer(newMessage);
      realtimeRef.current?.scheduleSimulatedReply({
        conversation: conv,
        userMessage: newMessage,
        participants: state.participants,
        currentUserId: state.currentUserId,
      });

      return newMessage;
    },
    [state.conversations, state.currentUserId, state.focusMode, state.participants]
  );

  const deliverScheduledNow = useCallback(
    (conversationId: string, messageId: string) => {
      const nowIso = new Date().toISOString();
      const conv = state.conversations.find((c) => c.id === conversationId);
      let deliveredMsg: Message | null = null;

      setState((prev) => {
        const msgs = prev.messages[conversationId] ?? [];
        const updated = msgs.map((m) => {
          if (m.id === messageId && m.status === "scheduled") {
            deliveredMsg = {
              ...m,
              status: "delivered",
              deliveredAt: nowIso,
              createdAt: nowIso,
              scheduledFor: undefined,
            };
            return deliveredMsg;
          }
          return m;
        });
        return {
          ...prev,
          messages: { ...prev.messages, [conversationId]: updated },
          lastSyncedAt: nowIso,
        };
      });

      if (conv && deliveredMsg) {
        realtimeRef.current?.scheduleSimulatedReply({
          conversation: conv,
          userMessage: deliveredMsg,
          participants: state.participants,
          currentUserId: state.currentUserId,
        });
      }
    },
    [state.conversations, state.currentUserId, state.participants]
  );

  const cancelScheduledMessage = useCallback(
    (conversationId: string, messageId: string) => {
      setState((prev) => ({
        ...prev,
        messages: {
          ...prev.messages,
          [conversationId]: (prev.messages[conversationId] ?? []).filter(
            (m) => !(m.id === messageId && m.status === "scheduled")
          ),
        },
        lastSyncedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const toggleDigestActionItem = useCallback((actionId: string) => {
    setState((prev) => {
      const curr = prev.completedDigestActionIds ?? [];
      const exists = curr.includes(actionId);
      return {
        ...prev,
        completedDigestActionIds: exists
          ? curr.filter((id) => id !== actionId)
          : [...curr, actionId],
        lastSyncedAt: new Date().toISOString(),
      };
    });
  }, []);

  const sendThreadReply = useCallback(
    (params: {
      conversationId: string;
      messageId: string;
      content: string;
      silent?: boolean;
    }) => {
      const conv = state.conversations.find((c) => c.id === params.conversationId);
      const parent = (state.messages[params.conversationId] ?? []).find(
        (m) => m.id === params.messageId
      );
      if (!conv || !parent || conv.roomStatus === "expired") return;

      const createdAt = new Date().toISOString();
      const reply = {
        id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        senderId: state.currentUserId,
        content: params.content,
        createdAt,
        silent: params.silent || state.focusMode === "stealth",
        encryptionHash: buildThreadHash(
          params.messageId,
          state.currentUserId,
          params.content,
          createdAt
        ),
      };

      setState((prev) => ({
        ...prev,
        messages: {
          ...prev.messages,
          [params.conversationId]: (prev.messages[params.conversationId] ?? []).map(
            (m) =>
              m.id === params.messageId
                ? { ...m, threadReplies: [...m.threadReplies, reply] }
                : m
          ),
        },
        lastSyncedAt: createdAt,
      }));

      realtimeRef.current?.scheduleSimulatedThreadReply({
        conversation: conv,
        parentMessage: parent,
        participants: state.participants,
        currentUserId: state.currentUserId,
      });
    },
    [
      state.conversations,
      state.currentUserId,
      state.focusMode,
      state.messages,
      state.participants,
    ]
  );

  const votePoll = useCallback(
    (conversationId: string, messageId: string, optionId: string) => {
      setState((prev) => {
        const uid = prev.currentUserId;
        const msgs = prev.messages[conversationId] ?? [];
        const updated = msgs.map((m) => {
          if (m.id !== messageId || m.microApp?.kind !== "poll") return m;
          const poll = m.microApp;
          const nextOptions = poll.options.map((opt) => {
            const hasVoted = opt.voterIds.includes(uid);
            if (opt.id === optionId) {
              return {
                ...opt,
                voterIds: hasVoted
                  ? opt.voterIds.filter((id) => id !== uid)
                  : [...opt.voterIds, uid],
              };
            }
            return poll.allowMultiple
              ? opt
              : { ...opt, voterIds: opt.voterIds.filter((id) => id !== uid) };
          });
          return { ...m, microApp: { ...poll, options: nextOptions } };
        });
        return {
          ...prev,
          messages: { ...prev.messages, [conversationId]: updated },
          lastSyncedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const toggleSplitSettled = useCallback(
    (conversationId: string, messageId: string, participantId: string) => {
      setState((prev) => {
        const msgs = prev.messages[conversationId] ?? [];
        const updated = msgs.map((m) => {
          if (m.id !== messageId || m.microApp?.kind !== "split") return m;
          const split = m.microApp;
          return {
            ...m,
            microApp: {
              ...split,
              splits: split.splits.map((s) =>
                s.participantId === participantId ? { ...s, settled: !s.settled } : s
              ),
            },
          };
        });
        return {
          ...prev,
          messages: { ...prev.messages, [conversationId]: updated },
          lastSyncedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const toggleTaskItem = useCallback(
    (conversationId: string, messageId: string, itemId: string) => {
      setState((prev) => {
        const msgs = prev.messages[conversationId] ?? [];
        const updated = msgs.map((m) => {
          if (m.id !== messageId || m.microApp?.kind !== "task") return m;
          const task = m.microApp;
          return {
            ...m,
            microApp: {
              ...task,
              items: task.items.map((item) =>
                item.id === itemId ? { ...item, done: !item.done } : item
              ),
            },
          };
        });
        return {
          ...prev,
          messages: { ...prev.messages, [conversationId]: updated },
          lastSyncedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const addTaskItem = useCallback(
    (conversationId: string, messageId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setState((prev) => {
        const msgs = prev.messages[conversationId] ?? [];
        const updated = msgs.map((m) => {
          if (m.id !== messageId || m.microApp?.kind !== "task") return m;
          const task = m.microApp;
          return {
            ...m,
            microApp: {
              ...task,
              items: [
                ...task.items,
                {
                  id: `t-${Date.now()}`,
                  text: trimmed,
                  done: false,
                  assigneeId: prev.currentUserId,
                },
              ],
            },
          };
        });
        return {
          ...prev,
          messages: { ...prev.messages, [conversationId]: updated },
          lastSyncedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const updatePrivacy = useCallback(
    (conversationId: string, patch: Partial<PrivacySettings>) => {
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId ? { ...c, privacy: { ...c.privacy, ...patch } } : c
        ),
        lastSyncedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const setSafetyVerified = useCallback(
    (conversationId: string, verified: boolean) => {
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId ? { ...c, safetyVerified: verified } : c
        ),
        lastSyncedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const createHushRoom = useCallback(
    (input: CreateRoomInput): Conversation => {
      const id = `room-${Date.now()}`;
      const expiresAt = new Date(Date.now() + DURATION_MS[input.duration]).toISOString();
      const createdAt = new Date().toISOString();

      const newRoom: Conversation = {
        id,
        kind: "room",
        title: input.title.trim(),
        subtitle: input.subtitle?.trim() || `Self-destructs in ${input.duration}`,
        participantIds: Array.from(
          new Set([state.currentUserId, ...input.participantIds])
        ),
        privacy: {
          shareOnlinePresence: true,
          sendTypingIndicators: true,
          sendReadReceipts: false,
        },
        safetyFingerprint: formatSafetyFingerprint(`${id}:${createdAt}`),
        safetyVerified: true,
        expiresAt,
        durationLabel: input.duration,
        roomStatus: "active",
      };

      const welcomeContent = `Ephemeral **Hush Room** initialized. All messages, tasks, and encryption keys will automatically wipe in **${input.duration}**.`;
      const welcomeMsg: Message = {
        id: `msg-init-${Date.now()}`,
        conversationId: id,
        senderId: state.currentUserId,
        content: welcomeContent,
        createdAt,
        deliveredAt: createdAt,
        status: "delivered",
        silent: true,
        threadReplies: [],
        encryptionMeta: buildEncryptionMeta(
          id,
          state.currentUserId,
          welcomeContent,
          createdAt,
          true
        ),
      };

      setState((prev) => ({
        ...prev,
        activeTab: "rooms",
        selectedConversationId: id,
        conversations: [newRoom, ...prev.conversations],
        messages: {
          ...prev.messages,
          [id]: [welcomeMsg],
        },
        lastSyncedAt: createdAt,
      }));

      return newRoom;
    },
    [state.currentUserId]
  );

  const expireRoomNow = useCallback((conversationId: string) => {
    const wipedAt = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId && c.kind === "room"
          ? {
              ...c,
              roomStatus: "expired",
              expiresAt: wipedAt,
              wipedAt,
            }
          : c
      ),
      messages: {
        ...prev.messages,
        [conversationId]: [],
      },
      lastSyncedAt: wipedAt,
    }));
  }, []);

  const markConversationRead = useCallback((conversationId: string) => {
    setState((prev) => {
      const conv = prev.conversations.find((c) => c.id === conversationId);
      const msgs = prev.messages[conversationId] ?? [];
      const nextStatus = conv?.privacy.sendReadReceipts ? ("read" as const) : undefined;
      return {
        ...prev,
        messages: {
          ...prev.messages,
          [conversationId]: msgs.map((m) => ({
            ...m,
            unread: false,
            status: nextStatus && m.status !== "scheduled" ? nextStatus : m.status,
          })),
        },
        lastSyncedAt: new Date().toISOString(),
      };
    });
  }, []);

  const toggleMessageRead = useCallback(
    (conversationId: string, messageId: string) => {
      setState((prev) => {
        const msgs = prev.messages[conversationId] ?? [];
        return {
          ...prev,
          messages: {
            ...prev.messages,
            [conversationId]: msgs.map((m) => {
              if (m.id !== messageId || m.status === "scheduled") return m;
              if (m.senderId === prev.currentUserId) {
                const nextStatus = m.status === "read" ? "delivered" : "read";
                return { ...m, status: nextStatus, unread: false };
              }
              const nextUnread = !m.unread;
              return {
                ...m,
                unread: nextUnread,
                status: nextUnread ? "delivered" : "read",
              };
            }),
          },
          lastSyncedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const setConversationBackground = useCallback(
    (conversationId: string, bg: ChatBackground) => {
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId ? { ...c, background: bg } : c
        ),
        lastSyncedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const setDefaultChatBackground = useCallback((bg: ChatBackground) => {
    setState((prev) => ({
      ...prev,
      defaultChatBackground: bg,
      lastSyncedAt: new Date().toISOString(),
    }));
  }, []);

  const recordCall = useCallback((record: CallRecord) => {
    setState((prev) => ({
      ...prev,
      callHistory: [record, ...(prev.callHistory ?? [])].slice(0, 40),
      lastSyncedAt: new Date().toISOString(),
    }));
  }, []);

  const resetDemoWorkspace = useCallback(async () => {
    const fresh = await resetWorkspaceStorage(sessionUser);
    setState(fresh);
  }, [sessionUser]);

  const selectedConversation = useMemo(
    () =>
      state.conversations.find((c) => c.id === state.selectedConversationId) ??
      state.conversations[0],
    [state.conversations, state.selectedConversationId]
  );

  const selectedMessages = useMemo(
    () =>
      selectedConversation ? state.messages[selectedConversation.id] ?? [] : [],
    [selectedConversation, state.messages]
  );

  const value: HushContextValue = {
    state,
    sessionUser,
    authReady,
    hydrated,
    nowMs,
    selectedConversation,
    selectedMessages,
    register,
    login,
    loginDemo,
    logout,
    updateProfile,
    startDirectChat,
    setFocusMode,
    setActiveTab,
    selectConversation,
    sendMessage,
    deliverScheduledNow,
    cancelScheduledMessage,
    toggleDigestActionItem,
    sendThreadReply,
    votePoll,
    toggleSplitSettled,
    toggleTaskItem,
    addTaskItem,
    updatePrivacy,
    setSafetyVerified,
    createHushRoom,
    expireRoomNow,
    markConversationRead,
    toggleMessageRead,
    setConversationBackground,
    setDefaultChatBackground,
    recordCall,
    resetDemoWorkspace,
  };

  return <HushContext.Provider value={value}>{children}</HushContext.Provider>;
}

export function useHush() {
  const ctx = useContext(HushContext);
  if (!ctx) {
    throw new Error("useHush must be used inside HushProvider");
  }
  return ctx;
}
