export function formatCallDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "00:00";
  const secs = Math.floor(totalSeconds);
  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const remSeconds = secs % 60;

  const mm = String(minutes).padStart(2, "0");
  const ss = String(remSeconds).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function summarizeCallOutcome(
  status: "connected" | "missed" | "declined" | "ended",
  durationSeconds = 0
): string {
  if (status === "missed") return "Missed call";
  if (status === "declined") return "Declined";
  if (durationSeconds <= 0) return "No answer";
  return `Ended · ${formatCallDuration(durationSeconds)}`;
}
