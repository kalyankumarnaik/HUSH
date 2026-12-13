export function createPrefixedId(prefix: string, randomHex?: string): string {
  const cleanPrefix = prefix.trim().replace(/[^a-z0-9_-]/gi, "").toLowerCase() || "id";
  const rand =
    randomHex ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return `${cleanPrefix}-${rand}`;
}

export function hasIdPrefix(id: string, prefix: string): boolean {
  return id.startsWith(`${prefix.trim().toLowerCase()}-`);
}
