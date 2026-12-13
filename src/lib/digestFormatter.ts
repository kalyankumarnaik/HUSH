export function countDigestHighlights(counts: {
  decisions: number;
  actionItems: number;
  sharedLinks: number;
}): number {
  return (
    Math.max(0, counts.decisions) +
    Math.max(0, counts.actionItems) +
    Math.max(0, counts.sharedLinks)
  );
}

export function formatDigestHeadline(unreadCount: number): string {
  if (unreadCount <= 0) return "Recent thread activity";
  return unreadCount === 1 ? "1 unread message summarized" : `${unreadCount} unread messages summarized`;
}
