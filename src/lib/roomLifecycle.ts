export function getRoomProgressPercent(
  createdAtIso: string,
  expiresAtIso: string,
  nowMs: number = Date.now()
): number {
  const start = new Date(createdAtIso).getTime();
  const end = new Date(expiresAtIso).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 100;
  const elapsed = Math.min(end - start, Math.max(0, nowMs - start));
  return Math.round((elapsed / (end - start)) * 100);
}

export function getRoomStatusLabel(
  expiresAtIso: string,
  nowMs: number = Date.now()
): "Active" | "Expiring Soon" | "Expired" {
  const end = new Date(expiresAtIso).getTime();
  if (Number.isNaN(end) || end <= nowMs) return "Expired";
  if (end - nowMs <= 15 * 60_000) return "Expiring Soon";
  return "Active";
}
