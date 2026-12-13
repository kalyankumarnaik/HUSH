import { buildEncryptionMeta, buildThreadHash } from "@/lib/crypto";
import type {
  Conversation,
  Message,
  Participant,
  RealtimeEvent,
} from "@/types/hush";

type Listener = (event: RealtimeEvent) => void;

/**
 * Clean real-time transport abstraction.
 * - Uses BroadcastChannel for instant multi-tab local-first sync
 * - Connects to /api/events SSE stream when online for server-pushed heartbeats/events
 * - Generates contextual simulated peer responses so the workspace is immediately testable
 */
export class HushRealtimeClient {
  private listeners = new Set<Listener>();
  private channel: BroadcastChannel | null = null;
  private eventSource: EventSource | null = null;
  private pendingTimers = new Set<number>();
  private disposed = false;

  getListenerCount(): number {
    return this.listeners.size;
  }

  getPendingTimerCount(): number {
    return this.pendingTimers.size;
  }

  private trackTimer(timerId: number): void {
    this.pendingTimers.add(timerId);
  }

  private clearTrackedTimer(timerId: number): void {
    this.pendingTimers.delete(timerId);
  }

  connect(): void {
    this.disposed = false;
    if (typeof window === "undefined") return;

    if ("BroadcastChannel" in window && !this.channel) {
      this.channel = new BroadcastChannel("hush-realtime-v1");
      this.channel.onmessage = (msg) => {
        if (msg.data && typeof msg.data === "object") {
          this.emit(msg.data as RealtimeEvent, false);
        }
      };
    }

    if ("EventSource" in window && !this.eventSource) {
      try {
        this.eventSource = new EventSource("/api/events");
        this.eventSource.onmessage = (ev) => {
          try {
            const payload = JSON.parse(ev.data) as { type?: string; event?: RealtimeEvent };
            if (payload.event) {
              this.emit(payload.event, false);
            }
          } catch {
            // Ignore heartbeat frames
          }
        };
      } catch {
        // Offline / local-first fallback continues seamlessly
      }
    }
  }

  disconnect(): void {
    this.disposed = true;
    for (const t of this.pendingTimers) {
      window.clearTimeout(t);
    }
    this.pendingTimers.clear();
    this.channel?.close();
    this.channel = null;
    this.eventSource?.close();
    this.eventSource = null;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  emit(event: RealtimeEvent, broadcast = true): void {
    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch {
        // Isolate subscriber exceptions so other listeners still receive events
      }
    }
    if (broadcast && this.channel) {
      try {
        this.channel.postMessage(event);
      } catch {
        // Ignore non-cloneable edge cases
      }
    }
  }

  async syncMessageToServer(message: Message): Promise<void> {
    try {
      await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(message),
      });
    } catch {
      // Local-first mode works offline
    }
  }

  scheduleSimulatedReply(params: {
    conversation: Conversation;
    userMessage: Message;
    participants: Record<string, Participant>;
    currentUserId: string;
  }): void {
    if (typeof window === "undefined" || this.disposed) return;
    const { conversation, userMessage, participants, currentUserId } = params;
    if (userMessage.status === "scheduled") return;
    if (conversation.roomStatus === "expired") return;

    const peerIds = conversation.participantIds.filter((id) => id !== currentUserId);
    if (peerIds.length === 0) return;

    const responderId =
      peerIds[Math.floor(Math.random() * peerIds.length)] ?? peerIds[0];
    const responder = participants[responderId];
    if (!responder) return;

    // Respect per-contact typing indicator privacy when in 1-on-1 or group override
    const showTyping = conversation.privacy.sendTypingIndicators;
    const baseDelay = userMessage.silent ? 2400 : 1300;

    if (conversation.privacy.sendReadReceipts) {
      const readTimer = window.setTimeout(() => {
        this.clearTrackedTimer(readTimer);
        this.emit({
          type: "read:receipt",
          conversationId: conversation.id,
          readerId: responderId,
        });
      }, 650);
      this.trackTimer(readTimer);
    }

    if (showTyping) {
      const typingTimer = window.setTimeout(() => {
        this.clearTrackedTimer(typingTimer);
        this.emit({
          type: "typing:update",
          conversationId: conversation.id,
          participantIds: [responderId],
        });
      }, 450);
      this.trackTimer(typingTimer);
    }

    const replyTimer = window.setTimeout(() => {
      this.clearTrackedTimer(replyTimer);
      if (showTyping) {
        this.emit({
          type: "typing:update",
          conversationId: conversation.id,
          participantIds: [],
        });
      }

      // If user posted a poll or task card, also simulate a live peer vote or check-off
      if (userMessage.microApp?.kind === "poll" && userMessage.microApp.options.length > 0) {
        const chosenIndex = Math.min(1, userMessage.microApp.options.length - 1);
        const updatedOptions = userMessage.microApp.options.map((opt, idx) =>
          idx === chosenIndex && !opt.voterIds.includes(responderId)
            ? { ...opt, voterIds: [...opt.voterIds, responderId] }
            : opt
        );
        this.emit({
          type: "microapp:update",
          conversationId: conversation.id,
          messageId: userMessage.id,
          microApp: { ...userMessage.microApp, options: updatedOptions },
        });
      }

      const content = buildContextualReply(
        conversation,
        userMessage,
        responder.name.split(" ")[0]
      );
      const createdAt = new Date().toISOString();
      const replyMessage: Message = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        conversationId: conversation.id,
        senderId: responderId,
        content,
        createdAt,
        deliveredAt: createdAt,
        status: conversation.privacy.sendReadReceipts ? "read" : "delivered",
        silent: userMessage.silent,
        unread: false,
        threadReplies: [],
        encryptionMeta: buildEncryptionMeta(
          conversation.id,
          responderId,
          content,
          createdAt,
          conversation.safetyVerified
        ),
      };

      this.emit({
        type: "message:new",
        conversationId: conversation.id,
        message: replyMessage,
      });
    }, baseDelay + 900);

    this.trackTimer(replyTimer);
  }

  scheduleSimulatedThreadReply(params: {
    conversation: Conversation;
    parentMessage: Message;
    participants: Record<string, Participant>;
    currentUserId: string;
  }): void {
    if (typeof window === "undefined" || this.disposed) return;
    const { conversation, parentMessage, participants, currentUserId } = params;
    const peerIds = conversation.participantIds.filter((id) => id !== currentUserId);
    const responderId = peerIds[0];
    if (!responderId || !participants[responderId]) return;

    const timer = window.setTimeout(() => {
      this.clearTrackedTimer(timer);
      const createdAt = new Date().toISOString();
      const content = "Good call keeping this in the sub-thread — logged for async review.";
      this.emit({
        type: "thread:reply",
        conversationId: conversation.id,
        messageId: parentMessage.id,
        reply: {
          id: `tr-${Date.now()}`,
          senderId: responderId,
          content,
          createdAt,
          silent: true,
          encryptionHash: buildThreadHash(parentMessage.id, responderId, content, createdAt),
        },
      });
    }, 1500);
    this.trackTimer(timer);
  }
}

function buildContextualReply(
  conversation: Conversation,
  userMessage: Message,
  peerFirstName: string
): string {
  if (userMessage.microApp?.kind === "poll") {
    return `Voted on **"${userMessage.microApp.question}"** — clean async way to decide without a meeting.`;
  }
  if (userMessage.microApp?.kind === "split") {
    return `Got the **${userMessage.microApp.description}** split card (${userMessage.microApp.currency}${userMessage.microApp.totalAmount.toFixed(2)}). Settling my share shortly.`;
  }
  if (userMessage.microApp?.kind === "task") {
    return `Added **"${userMessage.microApp.title}"** to my checklist.`;
  }
  if (userMessage.silent) {
    return `Received silently during focus block — appreciate the zero-ping delivery. I'll follow up calmly.`;
  }
  if (conversation.kind === "room") {
    return `Confirmed in this ephemeral room. Note that everything here self-destructs automatically when the countdown ends.`;
  }
  const lower = userMessage.content.toLowerCase();
  if (lower.includes("decision") || lower.includes("agreed")) {
    return `Decision captured — it should appear right inside **Smart Vault → Decisions** and **Hush Digest**.`;
  }
  if (lower.includes("http")) {
    return `Saved that link to the thread Vault. Thanks, ${peerFirstName} is checking it now too.`;
  }
  return `Makes total sense. Keeping this thread focused and encrypted on my end.`;
}
