export interface ThreadReplyLike {
  senderId: string;
  createdAt: string;
}

export function summarizeThreadReplies(replies: ThreadReplyLike[]): {
  count: number;
  uniqueParticipants: number;
  latestReplyAt: string | null;
  label: string;
} {
  if (replies.length === 0) {
    return { count: 0, uniqueParticipants: 0, latestReplyAt: null, label: "Reply in thread" };
  }
  const participants = new Set(replies.map((r) => r.senderId));
  const latest = replies[replies.length - 1]?.createdAt ?? null;
  const label = replies.length === 1 ? "1 reply" : `${replies.length} replies`;
  return {
    count: replies.length,
    uniqueParticipants: participants.size,
    latestReplyAt: latest,
    label,
  };
}
