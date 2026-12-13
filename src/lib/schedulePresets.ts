export function getInHoursIso(hours: number, nowMs: number = Date.now()): string {
  const safeHours = Number.isFinite(hours) && hours > 0 ? hours : 1;
  return new Date(nowMs + safeHours * 3600_000).toISOString();
}

export function getNextMorningIso(hour = 9, nowMs: number = Date.now()): string {
  const next = new Date(nowMs);
  next.setDate(next.getDate() + 1);
  next.setHours(hour, 0, 0, 0);
  return next.toISOString();
}

export function isFutureScheduleTimestamp(iso: string, nowMs: number = Date.now()): boolean {
  const target = new Date(iso).getTime();
  return !Number.isNaN(target) && target > nowMs;
}
