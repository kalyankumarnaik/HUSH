export function getKeyAgeDays(createdAtIso: string, nowMs: number = Date.now()): number {
  const createdMs = new Date(createdAtIso).getTime();
  if (Number.isNaN(createdMs)) return 0;
  return Math.max(0, Math.floor((nowMs - createdMs) / 86_400_000));
}

export function shouldRotateSafetyKey(
  createdAtIso: string,
  maxAgeDays = 90,
  nowMs: number = Date.now()
): boolean {
  return getKeyAgeDays(createdAtIso, nowMs) >= Math.max(1, maxAgeDays);
}
