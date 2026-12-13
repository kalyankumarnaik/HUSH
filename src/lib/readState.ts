export interface ReadStatusCandidate {
  unread?: boolean;
  silent?: boolean;
}

export function getReadDotTone(isRead: boolean): "green" | "red" {
  return isRead ? "green" : "red";
}

export function countUnreadMessages(messages: ReadStatusCandidate[]): number {
  return messages.filter((m) => Boolean(m.unread)).length;
}

export function hasOnlySilentUnread(messages: ReadStatusCandidate[]): boolean {
  const unread = messages.filter((m) => Boolean(m.unread));
  return unread.length > 0 && unread.every((m) => Boolean(m.silent));
}
