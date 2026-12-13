import type {
  Conversation,
  DigestActionItem,
  DigestDecision,
  DigestLink,
  DigestSummary,
  MediaAttachment,
  Message,
  Participant,
} from "@/types/hush";

export interface VaultExtraction {
  decisions: DigestDecision[];
  tasks: DigestActionItem[];
  links: DigestLink[];
  media: Array<{
    id: string;
    attachment: MediaAttachment;
    senderName: string;
    timestamp: string;
    messageId: string;
  }>;
}

const DECISION_PATTERNS = [
  /(?:^|\b)(?:decision|decided|agreed|confirmed|locked in|finalized|consensus)\s*[:\-–]\s*(.+)/i,
  /\bwe(?:'ll| will| are going to)\s+(ship|use|switch to|book|lock|adopt|stay with|move)\s+([^.!?\n]+[.!?]?)/i,
];

const ACTION_PATTERNS = [
  /(?:^|\b)(?:action(?:\s*item)?|todo|next\s*step|follow[- ]?up)\s*[:\-–]\s*(.+)/i,
  /\b(?:i'll|i will|can you|please)\s+(send|prepare|review|book|verify|update|share|deploy|audit|draft|finalize)\s+([^.!?\n]+[.!?]?)/i,
];

const URL_REGEX = /https?:\/\/[^\s<>)\]]+/gi;

function cleanMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

function inferLinkTitle(url: string): { title: string; domain: string } {
  try {
    const parsed = new URL(url);
    const domain = parsed.hostname.replace(/^www\./, "");
    const segments = parsed.pathname.split("/").filter(Boolean);
    const last = segments[segments.length - 1];
    if (!last) {
      return { title: domain, domain };
    }
    const readable = decodeURIComponent(last)
      .replace(/[-_]+/g, " ")
      .replace(/\.[a-z0-9]+$/i, "")
      .trim();
    const capitalized = readable.charAt(0).toUpperCase() + readable.slice(1);
    return {
      title: capitalized || domain,
      domain,
    };
  } catch {
    return { title: url, domain: "link" };
  }
}

export function extractVaultData(
  messages: Message[],
  participants: Record<string, Participant>
): VaultExtraction {
  const decisions: DigestDecision[] = [];
  const tasks: DigestActionItem[] = [];
  const links: DigestLink[] = [];
  const media: VaultExtraction["media"] = [];
  const seenUrls = new Set<string>();

  for (const msg of messages) {
    if (msg.status === "scheduled") continue;
    const authorName = participants[msg.senderId]?.name ?? "Unknown";

    const lines = msg.content.split(/\n+/);
    for (const rawLine of lines) {
      const line = cleanMarkdown(rawLine);
      if (!line) continue;

      for (const pattern of DECISION_PATTERNS) {
        const match = line.match(pattern);
        if (match) {
          const text = match[2] ? `${match[1]} ${match[2]}` : match[1];
          decisions.push({
            id: `dec-${msg.id}-${decisions.length}`,
            text: text.trim(),
            authorName,
            timestamp: msg.createdAt,
            messageId: msg.id,
          });
          break;
        }
      }

      const checkMatch = line.match(/^(?:[-*]\s*)?\[( |x|X)\]\s+(.+)$/);
      if (checkMatch) {
        const text = checkMatch[2].trim();
        tasks.push({
          id: `act-${msg.id}-${tasks.length}`,
          text: text.charAt(0).toUpperCase() + text.slice(1),
          owner: authorName,
          completed: checkMatch[1].toLowerCase() === "x",
          source: "message",
          messageId: msg.id,
        });
        continue;
      }

      for (const pattern of ACTION_PATTERNS) {
        const match = line.match(pattern);
        if (match) {
          const text = match[2] ? `${match[1]} ${match[2]}` : match[1];
          tasks.push({
            id: `act-${msg.id}-${tasks.length}`,
            text: text.charAt(0).toUpperCase() + text.slice(1).trim(),
            owner: authorName,
            completed: false,
            source: "message",
            messageId: msg.id,
          });
          break;
        }
      }
    }

    if (msg.microApp?.kind === "task") {
      for (const item of msg.microApp.items) {
        const assigneeName = item.assigneeId
          ? participants[item.assigneeId]?.name ?? authorName
          : authorName;
        tasks.push({
          id: `task-${msg.id}-${item.id}`,
          text: item.text,
          owner: assigneeName,
          completed: item.done,
          source: "task_card",
          messageId: msg.id,
        });
      }
    }

    if (msg.microApp?.kind === "poll") {
      const sorted = [...msg.microApp.options].sort(
        (a, b) => b.voterIds.length - a.voterIds.length
      );
      if (sorted[0] && sorted[0].voterIds.length > 0) {
        decisions.push({
          id: `poll-lead-${msg.id}`,
          text: `Poll "${msg.microApp.question}" leading with "${sorted[0].label}" (${sorted[0].voterIds.length} votes)`,
          authorName,
          timestamp: msg.createdAt,
          messageId: msg.id,
        });
      }
    }

    const urlMatches = [
      ...(msg.content.match(URL_REGEX) ?? []),
      ...msg.threadReplies.flatMap((reply) => reply.content.match(URL_REGEX) ?? []),
    ];

    for (const rawUrl of urlMatches) {
      const url = rawUrl.replace(/[.,;:!?]+$/, "");
      if (!url || seenUrls.has(url)) continue;
      seenUrls.add(url);
      const { title, domain } = inferLinkTitle(url);
      links.push({
        id: `lnk-${msg.id}-${links.length}`,
        url,
        title,
        domain,
        sharedBy: authorName,
        timestamp: msg.createdAt,
        messageId: msg.id,
      });
    }

    if (msg.attachments?.length) {
      for (const att of msg.attachments) {
        media.push({
          id: `med-${msg.id}-${att.id}`,
          attachment: att,
          senderName: authorName,
          timestamp: msg.createdAt,
          messageId: msg.id,
        });
      }
    }
  }

  return { decisions, tasks, links, media };
}

export function buildHushDigest(
  conversation: Conversation,
  messages: Message[],
  participants: Record<string, Participant>
): DigestSummary {
  const deliveredMessages = messages.filter((m) => m.status !== "scheduled");
  const unreadMessages = deliveredMessages.filter((m) => m.unread);
  const scope =
    unreadMessages.length > 0 ? unreadMessages : deliveredMessages.slice(-15);

  const extracted = extractVaultData(scope, participants);

  return {
    conversationId: conversation.id,
    generatedAt: new Date().toISOString(),
    unreadCount: unreadMessages.length,
    decisions: extracted.decisions,
    actionItems: extracted.tasks,
    sharedLinks: extracted.links,
  };
}
