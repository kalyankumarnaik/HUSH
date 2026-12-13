export function buildConversationAriaLabel(params: {
  title: string;
  unreadCount?: number;
  kind?: "direct" | "group" | "room";
}): string {
  const kindLabel =
    params.kind === "room"
      ? "Hush Room"
      : params.kind === "group"
        ? "Group chat"
        : "Direct chat";
  const unreadSuffix =
    params.unreadCount && params.unreadCount > 0
      ? `, ${params.unreadCount} unread`
      : ", no unread messages";
  return `${kindLabel}: ${params.title}${unreadSuffix}`;
}

export function buildReadStatusAriaLabel(isRead: boolean): string {
  return isRead ? "Message read" : "Message unread";
}
