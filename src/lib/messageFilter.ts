export interface FilterableMessage {
  senderId: string;
  unread?: boolean;
  silent?: boolean;
  hasMicroApp?: boolean;
}

export function filterMessages<T extends FilterableMessage>(
  messages: T[],
  criteria: { unreadOnly?: boolean; silentOnly?: boolean; senderId?: string; microAppsOnly?: boolean }
): T[] {
  return messages.filter((msg) => {
    if (criteria.unreadOnly && !msg.unread) return false;
    if (criteria.silentOnly && !msg.silent) return false;
    if (criteria.senderId && msg.senderId !== criteria.senderId) return false;
    if (criteria.microAppsOnly && !msg.hasMicroApp) return false;
    return true;
  });
}
