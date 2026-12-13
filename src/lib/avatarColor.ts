const BLUE_PALETTE = [
  "#2563EB",
  "#1D4ED8",
  "#0284C7",
  "#0EA5E9",
  "#3B82F6",
  "#4F46E5",
];

export function pickAvatarColor(seed: string): string {
  const normalized = seed.trim() || "hush";
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return BLUE_PALETTE[hash % BLUE_PALETTE.length];
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
