export interface StatMessageLike {
  unread?: boolean;
  silent?: boolean;
  hasMicroApp?: boolean;
}

export function summarizeConversationMessages(messages: StatMessageLike[]): {
  total: number;
  unread: number;
  silent: number;
  microApps: number;
} {
  let unread = 0;
  let silent = 0;
  let microApps = 0;

  for (const msg of messages) {
    if (msg.unread) unread += 1;
    if (msg.silent) silent += 1;
    if (msg.hasMicroApp) microApps += 1;
  }

  return { total: messages.length, unread, silent, microApps };
}
