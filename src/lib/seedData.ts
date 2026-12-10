import { buildEncryptionMeta, buildThreadHash, formatSafetyFingerprint } from "@/lib/crypto";
import type {
  AuthUser,
  Conversation,
  HushWorkspaceState,
  Message,
  Participant,
} from "@/types/hush";

function minutesAgo(mins: number): string {
  return new Date(Date.now() - mins * 60_000).toISOString();
}

function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 3_600_000).toISOString();
}

function tomorrowAtNineIso(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(9, 0, 0, 0);
  return date.toISOString();
}

export function createSeedWorkspace(authUser?: AuthUser | null): HushWorkspaceState {
  const currentUserId = authUser?.id ?? "user-you";

  const participants: Record<string, Participant> = {
    [currentUserId]: {
      id: currentUserId,
      name: authUser?.name ?? "Kalyan Rao",
      handle: authUser?.handle ?? "@kalyan",
      email: authUser?.email ?? "kalyan@hush.app",
      phone: authUser?.phone ?? "+1 (415) 555-0192",
      location: authUser?.location ?? "San Francisco, CA",
      birthday: authUser?.birthday ?? "1996-05-14",
      pronouns: authUser?.pronouns ?? "he/him",
      occupation: authUser?.occupation ?? "Product Lead",
      bio: authUser?.bio ?? "Building calm, private tools for async teams.",
      statusMessage: authUser?.statusMessage ?? "Speak freely. Stay focused.",
      avatarInitials: authUser?.avatarInitials ?? "KR",
      avatarColor: authUser?.avatarColor ?? "#2563EB",
      avatarImage: authUser?.avatarImage,
      role: "You",
      online: true,
      publicKeyFingerprint: authUser?.publicKeyFingerprint ?? "7A91 E4B0 3C2D 8F11",
    },
    "user-elena": {
      id: "user-elena",
      name: "Elena Rostova",
      handle: "@elena",
      avatarInitials: "ER",
      avatarColor: "#0284C7",
      location: "Zurich, CH",
      occupation: "Principal Designer",
      role: "Principal Designer",
      online: true,
      publicKeyFingerprint: "9F04 12C8 A7D3 44E9",
    },
    "user-marcus": {
      id: "user-marcus",
      name: "Marcus Vance",
      handle: "@marcus",
      avatarInitials: "MV",
      avatarColor: "#1D4ED8",
      location: "Berlin, DE",
      occupation: "Systems Architect",
      role: "Systems Architect",
      online: false,
      lastSeen: "22m ago",
      publicKeyFingerprint: "4D82 6E1A C903 B512",
    },
    "user-priya": {
      id: "user-priya",
      name: "Priya Nair",
      handle: "@priya",
      avatarInitials: "PN",
      avatarColor: "#0EA5E9",
      location: "Bengaluru, IN",
      occupation: "Security Engineer",
      role: "Security Engineer",
      online: true,
      publicKeyFingerprint: "2B67 D104 88FE 93A1",
    },
    "user-noah": {
      id: "user-noah",
      name: "Noah Lindqvist",
      handle: "@noah",
      avatarInitials: "NL",
      avatarColor: "#3B82F6",
      location: "Stockholm, SE",
      occupation: "Frontend Engineer",
      role: "Frontend Engineer",
      online: false,
      lastSeen: "1h ago",
      publicKeyFingerprint: "C318 5A90 74BD 02E7",
    },
  };

  const conversations: Conversation[] = [
    {
      id: "group-core",
      kind: "group",
      title: "Kyoto & Sprint Crew",
      subtitle: "5 members • Product & Trip Ops",
      participantIds: [currentUserId, "user-elena", "user-marcus", "user-priya", "user-noah"],
      privacy: {
        shareOnlinePresence: true,
        sendTypingIndicators: true,
        sendReadReceipts: true,
      },
      safetyFingerprint: formatSafetyFingerprint("group-core:v2:keys"),
      safetyVerified: true,
      pinned: true,
    },
    {
      id: "dm-elena",
      kind: "direct",
      title: "Elena Rostova",
      subtitle: "Principal Designer",
      participantIds: [currentUserId, "user-elena"],
      privacy: {
        shareOnlinePresence: true,
        sendTypingIndicators: false,
        sendReadReceipts: false,
      },
      safetyFingerprint: formatSafetyFingerprint("dm-elena:keys"),
      safetyVerified: true,
      pinned: true,
    },
    {
      id: "dm-marcus",
      kind: "direct",
      title: "Marcus Vance",
      subtitle: "Systems Architect",
      participantIds: [currentUserId, "user-marcus"],
      privacy: {
        shareOnlinePresence: false,
        sendTypingIndicators: true,
        sendReadReceipts: true,
      },
      safetyFingerprint: formatSafetyFingerprint("dm-marcus:keys"),
      safetyVerified: false,
    },
    {
      id: "room-weekend",
      kind: "room",
      title: "Weekend Trip",
      subtitle: "Ephemeral cabin & trail sync",
      participantIds: [currentUserId, "user-elena", "user-priya", "user-noah"],
      privacy: {
        shareOnlinePresence: true,
        sendTypingIndicators: true,
        sendReadReceipts: false,
      },
      safetyFingerprint: formatSafetyFingerprint("room-weekend:ephemeral"),
      safetyVerified: true,
      expiresAt: hoursFromNow(0.75),
      durationLabel: "1 hour",
      roomStatus: "active",
    },
  ];

  const makeMsg = (
    id: string,
    conversationId: string,
    senderId: string,
    content: string,
    minsAgo: number,
    opts?: Partial<Message>
  ): Message => {
    const createdAt = opts?.createdAt ?? minutesAgo(minsAgo);
    return {
      id,
      conversationId,
      senderId,
      content,
      createdAt,
      deliveredAt: opts?.status === "scheduled" ? undefined : createdAt,
      status: opts?.status ?? "read",
      silent: opts?.silent,
      unread: opts?.unread,
      microApp: opts?.microApp,
      attachments: opts?.attachments,
      threadReplies: opts?.threadReplies ?? [],
      scheduledFor: opts?.scheduledFor,
      encryptionMeta: buildEncryptionMeta(conversationId, senderId, content, createdAt, true),
    };
  };

  // 1. Direct chat with Elena (Silent Pings + Custom Privacy + Sub-thread)
  const dmElenaMessages: Message[] = [
    makeMsg(
      "elena-1",
      "dm-elena",
      "user-elena",
      "Morning! I refined the calm light contrast tokens so the chat surface stays warm and glare-free all day.",
      195,
      {
        attachments: [
          {
            id: "att-tokens",
            name: "hush-dark-tokens-v3.fig",
            kind: "doc",
            sizeLabel: "2.4 MB",
            mimeType: "application/figma",
            previewGradient: "from-indigo-500/30 via-slate-800 to-emerald-500/20",
          },
        ],
        threadReplies: [
          {
            id: "elena-tr-1",
            senderId: currentUserId,
            content: "Tested on OLED — the `rgba(255,255,255,0.07)` hairline borders feel crisp without glowing.",
            createdAt: minutesAgo(180),
            encryptionHash: buildThreadHash("elena-1", currentUserId, "Tested on OLED", minutesAgo(180)),
          },
          {
            id: "elena-tr-2",
            senderId: "user-elena",
            content: "Decision: Let's freeze the surface palette for the beta milestone.",
            createdAt: minutesAgo(172),
            silent: true,
            encryptionHash: buildThreadHash("elena-1", "user-elena", "Decision", minutesAgo(172)),
          },
        ],
      }
    ),
    makeMsg(
      "elena-2",
      "dm-elena",
      currentUserId,
      "Sent this without ringing your phone while you're in deep work: https://linear.app/design-system/calm-surfaces — let me know when you're up for a quick async pass.",
      94,
      { silent: true }
    ),
    makeMsg(
      "elena-3",
      "dm-elena",
      "user-elena",
      "Appreciate the silent ping! Checked the link and updated the badge spacing. Notice my typing & read receipts are off for this thread so neither of us feels rushed.",
      38,
      { silent: true, unread: true }
    ),
    makeMsg(
      "elena-4",
      "dm-elena",
      "user-elena",
      "Left a quick voice note on the spacing tweaks:",
      14,
      {
        silent: true,
        unread: true,
        attachments: [
          {
            id: "att-elena-voice",
            name: "elena-design-note.webm",
            kind: "audio",
            sizeLabel: "54 KB",
            mimeType: "audio/webm",
            durationSeconds: 14,
            waveform: [
              0.3, 0.55, 0.8, 0.62, 0.9, 0.48, 0.7, 0.85, 0.52, 0.66, 0.92, 0.45,
              0.74, 0.6, 0.82, 0.4, 0.58, 0.35,
            ],
          },
        ],
      }
    ),
  ];

  // 2. Direct chat with Marcus (Scheduled message + Silent Ping + Custom Privacy)
  const dmMarcusMessages: Message[] = [
    makeMsg(
      "marcus-1",
      "dm-marcus",
      "user-marcus",
      "Here is the draft X25519 key rotation spec. We're keeping per-message SHA-256 verification metadata visible right in the drawer.",
      260,
      {
        attachments: [
          {
            id: "att-x25519",
            name: "x25519-ratchet-spec.pdf",
            kind: "doc",
            sizeLabel: "840 KB",
            mimeType: "application/pdf",
            previewGradient: "from-amber-500/20 via-slate-800 to-indigo-500/20",
          },
        ],
      }
    ),
    makeMsg(
      "marcus-2",
      "dm-marcus",
      currentUserId,
      "Reviewed sections 2–4. I'll send the benchmark comparison once the local IndexedDB stress test finishes.",
      130,
      { silent: true }
    ),
    makeMsg(
      "marcus-3",
      "dm-marcus",
      currentUserId,
      "Morning Marcus — did the key-verification benchmark hit <12ms on Safari and Chrome? Ready for a 10m sync whenever you're free.",
      15,
      {
        status: "scheduled",
        scheduledFor: tomorrowAtNineIso(),
      }
    ),
  ];

  // 3. Active Group Chat ("Kyoto & Sprint Crew") with 18 unread messages, /poll, /split, /task
  const groupMessages: Message[] = [
    makeMsg(
      "grp-1",
      "group-core",
      currentUserId,
      "Pinned our async workspace here so we keep both the **Kyoto offsite** and **Hush v1.0** release calm and organized.",
      320
    ),
    makeMsg(
      "grp-2",
      "group-core",
      "user-priya",
      "Security audit kickoff doc is live: https://hush.internal/security/e2ee-checklist",
      142,
      { unread: true }
    ),
    makeMsg(
      "grp-3",
      "group-core",
      "user-elena",
      "Decision: We'll ship the calm blue & white canvas as the default theme and keep unread badges clean blue instead of noisy red.",
      135,
      { unread: true }
    ),
    makeMsg(
      "grp-4",
      "group-core",
      "user-marcus",
      "Action: I'll benchmark the local-first IndexedDB hydration with 10k encrypted envelopes before Friday.",
      128,
      { unread: true }
    ),
    makeMsg(
      "grp-5",
      "group-core",
      "user-noah",
      "Shared the Kyoto Shinkansen timetable & luggage forwarding guide: https://japan-guide.com/e/e2018.html",
      121,
      { unread: true }
    ),
    makeMsg(
      "grp-6",
      "group-core",
      "user-elena",
      "Here is the visual concept for the Hush Digest drawer header.",
      115,
      {
        unread: true,
        attachments: [
          {
            id: "att-digest-ui",
            name: "digest-drawer-mockup.png",
            kind: "image",
            sizeLabel: "1.8 MB",
            mimeType: "image/png",
            previewGradient: "from-indigo-500/40 via-purple-500/20 to-emerald-400/30",
          },
        ],
      }
    ),
    makeMsg(
      "grp-7",
      "group-core",
      "user-priya",
      "Decision: Ephemeral Hush Rooms will wipe local message payloads immediately when the countdown reaches `00:00`.",
      106,
      { unread: true }
    ),
    makeMsg(
      "grp-8",
      "group-core",
      "user-marcus",
      "Dropped a quick vote on where we should wrap up Friday evening:",
      98,
      {
        unread: true,
        microApp: {
          kind: "poll",
          id: "poll-kyoto-dinner",
          question: "Friday design review & team dinner spot?",
          allowMultiple: false,
          options: [
            {
              id: "opt-1",
              label: "Pontocho Alley Izakaya (quiet tatami room)",
              voterIds: ["user-elena", "user-priya"],
            },
            {
              id: "opt-2",
              label: "Kamo River Ramen & Matcha Walk",
              voterIds: ["user-noah"],
            },
            {
              id: "opt-3",
              label: "Stay in Ryokan + Order Kaiseki",
              voterIds: ["user-marcus"],
            },
          ],
        },
      }
    ),
    makeMsg(
      "grp-9",
      "group-core",
      "user-noah",
      "Action: Can you review the slash-command palette keyboard navigation PR? https://github.com/hush-app/core/pull/412",
      89,
      {
        unread: true,
        threadReplies: [
          {
            id: "grp-tr-1",
            senderId: "user-elena",
            content: "Checked ArrowUp/ArrowDown + Enter — feels as snappy as Raycast!",
            createdAt: minutesAgo(82),
            encryptionHash: buildThreadHash("grp-9", "user-elena", "Checked ArrowUp", minutesAgo(82)),
          },
        ],
      }
    ),
    makeMsg(
      "grp-10",
      "group-core",
      "user-elena",
      "I fronted the Shinkansen seats + Ryokan deposit so we don't lose the group block. Split card below:",
      78,
      {
        unread: true,
        microApp: {
          kind: "split",
          id: "split-kyoto-rail",
          description: "Shinkansen + Ryokan Deposit",
          totalAmount: 420,
          currency: "$",
          paidById: "user-elena",
          splits: [
            { participantId: currentUserId, amount: 105, settled: false },
            { participantId: "user-marcus", amount: 105, settled: true },
            { participantId: "user-priya", amount: 105, settled: false },
            { participantId: "user-noah", amount: 105, settled: true },
          ],
        },
      }
    ),
    makeMsg(
      "grp-11",
      "group-core",
      "user-priya",
      "Confirmed: All 1-on-1 safety fingerprints now format into 48-char hex blocks verified client-side.",
      70,
      { unread: true, silent: true }
    ),
    makeMsg(
      "grp-12",
      "group-core",
      "user-marcus",
      "Action: I'll finalize the WebSocket reconnect jitter backoff before tomorrow's demo.",
      62,
      { unread: true, silent: true }
    ),
    makeMsg(
      "grp-13",
      "group-core",
      "user-noah",
      "Linked the Kyoto walking map with coffee spots for morning focus blocks: https://maps.app.goo.gl/kyoto-calm-walk",
      54,
      { unread: true }
    ),
    makeMsg(
      "grp-14",
      "group-core",
      "user-priya",
      "Tracked our final pre-launch privacy checks here — check off yours as you finish:",
      45,
      {
        unread: true,
        microApp: {
          kind: "task",
          id: "task-privacy-audit",
          title: "Pre-Launch Privacy Audit",
          items: [
            {
              id: "t-1",
              text: "Verify per-contact read receipt suppression",
              done: true,
              assigneeId: "user-priya",
            },
            {
              id: "t-2",
              text: "Audit Silent Ping zero-alert delivery path",
              done: false,
              assigneeId: currentUserId,
            },
            {
              id: "t-3",
              text: "Test auto-wipe on expired Hush Rooms",
              done: false,
              assigneeId: "user-marcus",
            },
          ],
        },
      }
    ),
    makeMsg(
      "grp-15",
      "group-core",
      "user-elena",
      "Decision: Let's keep the right Context Vault collapsible on desktop and slide-over on tablet/mobile.",
      33,
      { unread: true }
    ),
    makeMsg(
      "grp-16",
      "group-core",
      "user-noah",
      "Pushed the Framer Motion spring curves (`stiffness: 380, damping: 32`) so micro-cards glide instead of bouncing.",
      24,
      { unread: true, silent: true }
    ),
    makeMsg(
      "grp-17",
      "group-core",
      "user-marcus",
      "Action: Please review the Hush Digest output on this channel once you're back from focus mode!",
      16,
      { unread: true }
    ),
    makeMsg(
      "grp-18",
      "group-core",
      "user-priya",
      "Everything is encrypted end-to-end and queued calmly. Check **Hush Digest** at the top right whenever you're ready.",
      9,
      { unread: true, silent: true }
    ),
  ];

  // 4. Active Ephemeral Hush Room ("Weekend Trip")
  const roomWeekendMessages: Message[] = [
    makeMsg(
      "room-1",
      "room-weekend",
      "user-elena",
      "Created this **Hush Room** for the weekend cabin logistics. Everything here auto-wipes when the timer hits zero.",
      34
    ),
    makeMsg(
      "room-2",
      "room-weekend",
      "user-noah",
      "Gate code is `4829#` and cabin Wi-Fi is `PineRidge-5G`. Glad this self-destructs after we check out!",
      21,
      { unread: true }
    ),
    makeMsg(
      "room-3",
      "room-weekend",
      "user-priya",
      "Quick packing checklist before we leave:",
      11,
      {
        unread: true,
        microApp: {
          kind: "task",
          id: "task-cabin-pack",
          title: "Cabin Packing List",
          items: [
            { id: "pack-1", text: "Pour-over kettle & beans", done: true, assigneeId: "user-elena" },
            { id: "pack-2", text: "Portable Starlink mini + USB-C hub", done: false, assigneeId: currentUserId },
            { id: "pack-3", text: "Headlamps for twilight trail", done: false, assigneeId: "user-noah" },
          ],
        },
      }
    ),
  ];

  return {
    version: 1,
    currentUserId,
    focusMode: "active",
    activeTab: "chats",
    selectedConversationId: "group-core",
    participants,
    conversations,
    messages: {
      "group-core": groupMessages,
      "dm-elena": dmElenaMessages,
      "dm-marcus": dmMarcusMessages,
      "room-weekend": roomWeekendMessages,
    },
    defaultChatBackground: {
      kind: "default",
      value: "classic-blue",
      blur: 0,
      overlayOpacity: 0.15,
    },
    callHistory: [
      {
        id: "call-seed-1",
        kind: "group",
        title: "Kyoto & Sprint Crew",
        conversationId: "group-core",
        participantIds: ["user-elena", "user-marcus", "user-priya"],
        startedAt: minutesAgo(210),
        durationSeconds: 1140,
        status: "completed",
      },
      {
        id: "call-seed-2",
        kind: "video",
        title: "Elena Rostova",
        conversationId: "dm-elena",
        participantIds: ["user-elena"],
        startedAt: minutesAgo(420),
        durationSeconds: 512,
        status: "completed",
      },
      {
        id: "call-seed-3",
        kind: "voice",
        title: "Marcus Vance",
        conversationId: "dm-marcus",
        participantIds: ["user-marcus"],
        startedAt: minutesAgo(960),
        durationSeconds: 0,
        status: "missed",
      },
    ],
    lastSyncedAt: new Date().toISOString(),
  };
}
