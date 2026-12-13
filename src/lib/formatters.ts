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

export function formatRelativeTime(iso: string, nowMs: number = Date.now()): string {
  const timestamp = new Date(iso).getTime();
  if (Number.isNaN(timestamp)) return "";

  const diffSeconds = Math.max(0, Math.floor((nowMs - timestamp) / 1000));
  if (diffSeconds < 45) return "Just now";
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;

  const diffDays = Math.floor(diffSeconds / 86400);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Date(timestamp).toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return unitIndex === 0 ? `${Math.round(value)} B` : `${value.toFixed(1)} ${units[unitIndex]}`;
}

export function truncateText(text: string, maxLength: number): string {
  const trimmed = text.trim();
  if (maxLength <= 0) return "";
  if (trimmed.length <= maxLength) return trimmed;
  if (maxLength === 1) return "…";
  return `${trimmed.slice(0, maxLength - 1).trimEnd()}…`;
}
