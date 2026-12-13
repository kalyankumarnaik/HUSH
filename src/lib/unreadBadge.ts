export function capBadgeCount(count: number, cap = 99): string {
  if (!Number.isFinite(count) || count <= 0) return "";
  const whole = Math.floor(count);
  return whole > cap ? `${cap}+` : String(whole);
}

export function formatUnreadDigestLabel(unreadCount: number): string {
  if (!Number.isFinite(unreadCount) || unreadCount <= 0) {
    return "All caught up";
  }
  const whole = Math.floor(unreadCount);
  return whole === 1 ? "1 unread note" : `${whole} unread digest`;
}
