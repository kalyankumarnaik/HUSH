const HANDLE_REGEX = /^@[a-z0-9_]{3,24}$/;

export function normalizeHandle(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return "";
  return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
}

export function isValidHandle(raw: string): boolean {
  return HANDLE_REGEX.test(normalizeHandle(raw));
}

export function isValidDisplayName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 2 && trimmed.length <= 48;
}

export function sanitizeRoomTitle(title: string, maxLength = 48): string {
  return title
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, Math.max(1, maxLength));
}
