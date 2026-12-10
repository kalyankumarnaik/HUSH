export function formatShortTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function formatScheduledLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Scheduled";
  const now = new Date();
  const isTomorrow =
    date.getDate() === now.getDate() + 1 &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const time = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (isTomorrow) return `Tomorrow at ${time}`;

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
  if (isToday) return `Today at ${time}`;

  return `${date.toLocaleDateString([], { month: "short", day: "numeric" })} at ${time}`;
}

export function formatCountdown(expiresAtIso: string, nowMs: number): {
  expired: boolean;
  label: string;
  urgent: boolean;
} {
  const target = new Date(expiresAtIso).getTime();
  const diff = Math.max(0, target - nowMs);
  if (diff <= 0) {
    return { expired: true, label: "00:00:00", urgent: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return {
      expired: false,
      label: `${days}d ${hours}h ${String(minutes).padStart(2, "0")}m`,
      urgent: false,
    };
  }
  if (hours > 0) {
    return {
      expired: false,
      label: `${hours}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`,
      urgent: false,
    };
  }
  return {
    expired: false,
    label: `${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`,
    urgent: minutes < 5,
  };
}
