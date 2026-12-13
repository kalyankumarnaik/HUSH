export function isWithinWindowMs(
  targetMs: number,
  nowMs: number,
  windowMs: number
): boolean {
  if (!Number.isFinite(targetMs) || !Number.isFinite(nowMs) || windowMs < 0) return false;
  return Math.abs(nowMs - targetMs) <= windowMs;
}

export function formatElapsedSeconds(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return "0s";
  const secs = Math.floor(totalSeconds);
  if (secs < 60) return `${secs}s`;
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return rem === 0 ? `${mins}m` : `${mins}m ${rem}s`;
}
