export interface GroupableMessage {
  senderId: string;
  createdAt: string;
  status?: string;
}

export function shouldGroupConsecutiveMessages(
  previous: GroupableMessage | undefined,
  current: GroupableMessage,
  windowMs = 5 * 60_000
): boolean {
  if (!previous) return false;
  if (previous.senderId !== current.senderId) return false;
  if (previous.status === "scheduled" || current.status === "scheduled") return false;

  const prevTime = new Date(previous.createdAt).getTime();
  const currTime = new Date(current.createdAt).getTime();
  if (Number.isNaN(prevTime) || Number.isNaN(currTime)) return false;

  const delta = currTime - prevTime;
  return delta >= 0 && delta <= windowMs;
}
