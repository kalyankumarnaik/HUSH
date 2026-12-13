export function formatPresenceStatus(params: {
  online: boolean;
  shareOnlinePresence: boolean;
  lastSeenLabel?: string;
}): string {
  if (!params.shareOnlinePresence) return "Presence hidden";
  if (params.online) return "Online";
  return params.lastSeenLabel ? `Last seen ${params.lastSeenLabel}` : "Offline";
}
