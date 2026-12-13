export type FocusMode = "active" | "quiet_hours" | "stealth";

export type SidebarTab = "chats" | "rooms" | "vault";

export type VaultTab = "decisions" | "tasks" | "links" | "media";

export type RoomDuration = "1 hour" | "24 hours" | "7 days";

export interface PrivacySettings {
  shareOnlinePresence: boolean;
  sendTypingIndicators: boolean;
  sendReadReceipts: boolean;
}

export interface ChatBackground {
  kind: "default" | "preset" | "image";
  value: string;
  blur?: number;
  overlayOpacity?: number;
}

export interface CallParticipantState {
  participantId: string;
  muted: boolean;
  cameraOn: boolean;
  speaking?: boolean;
}

export interface CallRecord {
  id: string;
  kind: "voice" | "video" | "group";
  title: string;
  conversationId?: string;
  participantIds: string[];
  startedAt: string;
  durationSeconds: number;
  status: "completed" | "missed" | "ongoing";
}

export interface Participant {
  id: string;
  name: string;
  handle: string;
  email?: string;
  phone?: string;
  location?: string;
  birthday?: string;
  pronouns?: string;
  occupation?: string;
  bio?: string;
  statusMessage?: string;
  avatarInitials: string;
  avatarColor: string;
  avatarImage?: string;
  role?: string;
  online: boolean;
  lastSeen?: string;
  publicKeyFingerprint: string;
}

export interface AuthUser {
  id: string;
  name: string;
  handle: string;
  email: string;
  phone?: string;
  location?: string;
  birthday?: string;
  pronouns?: string;
  occupation?: string;
  bio?: string;
  statusMessage?: string;
  avatarInitials: string;
  avatarColor: string;
  avatarImage?: string;
  publicKeyFingerprint: string;
  createdAt: string;
}

export interface PollOption {
  id: string;
  label: string;
  voterIds: string[];
}

export interface PollMicroApp {
  kind: "poll";
  id: string;
  question: string;
  options: PollOption[];
  allowMultiple: boolean;
}

export interface SplitParticipant {
  participantId: string;
  amount: number;
  settled: boolean;
}

export interface SplitMicroApp {
  kind: "split";
  id: string;
  description: string;
  totalAmount: number;
  currency: string;
  paidById: string;
  splits: SplitParticipant[];
}

export interface TaskItem {
  id: string;
  text: string;
  done: boolean;
  assigneeId?: string;
}

export interface TaskMicroApp {
  kind: "task";
  id: string;
  title: string;
  items: TaskItem[];
}

export type InlineMicroApp = PollMicroApp | SplitMicroApp | TaskMicroApp;

export interface MediaAttachment {
  id: string;
  name: string;
  kind: "image" | "doc" | "audio";
  sizeLabel: string;
  mimeType: string;
  previewGradient?: string;
  audioDataUrl?: string;
  durationSeconds?: number;
  waveform?: number[];
}

export interface ThreadReply {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
  silent?: boolean;
  encryptionHash: string;
}

export interface EncryptionMeta {
  algorithm: "X25519-ChaCha20-Poly1305";
  keyId: string;
  hash: string;
  verified: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  deliveredAt?: string;
  scheduledFor?: string;
  status: "scheduled" | "sent" | "delivered" | "read";
  silent?: boolean;
  unread?: boolean;
  microApp?: InlineMicroApp;
  attachments?: MediaAttachment[];
  threadReplies: ThreadReply[];
  encryptionMeta: EncryptionMeta;
}

export interface Conversation {
  id: string;
  kind: "direct" | "group" | "room";
  title: string;
  subtitle?: string;
  participantIds: string[];
  privacy: PrivacySettings;
  safetyFingerprint: string;
  safetyVerified: boolean;
  expiresAt?: string;
  durationLabel?: RoomDuration;
  roomStatus?: "active" | "expired";
  wipedAt?: string;
  pinned?: boolean;
  typingParticipantIds?: string[];
  background?: ChatBackground;
}

export interface DigestDecision {
  id: string;
  text: string;
  authorName: string;
  timestamp: string;
  messageId: string;
}

export interface DigestActionItem {
  id: string;
  text: string;
  owner: string;
  completed: boolean;
  source: "message" | "task_card";
  messageId: string;
}

export interface DigestLink {
  id: string;
  url: string;
  title: string;
  domain: string;
  sharedBy: string;
  timestamp: string;
  messageId: string;
}

export interface DigestSummary {
  conversationId: string;
  generatedAt: string;
  unreadCount: number;
  decisions: DigestDecision[];
  actionItems: DigestActionItem[];
  sharedLinks: DigestLink[];
}

export interface HushWorkspaceState {
  version: number;
  currentUserId: string;
  focusMode: FocusMode;
  activeTab: SidebarTab;
  selectedConversationId: string;
  participants: Record<string, Participant>;
  conversations: Conversation[];
  messages: Record<string, Message[]>;
  defaultChatBackground?: ChatBackground;
  callHistory?: CallRecord[];
  completedDigestActionIds?: string[];
  lastSyncedAt: string;
}

export type RealtimeEvent =
  | { type: "message:new"; conversationId: string; message: Message }
  | { type: "message:delivered"; conversationId: string; messageId: string; deliveredAt: string }
  | { type: "thread:reply"; conversationId: string; messageId: string; reply: ThreadReply }
  | { type: "microapp:update"; conversationId: string; messageId: string; microApp: InlineMicroApp }
  | { type: "typing:update"; conversationId: string; participantIds: string[] }
  | { type: "room:expired"; conversationId: string; wipedAt: string }
  | { type: "read:receipt"; conversationId: string; readerId: string };
