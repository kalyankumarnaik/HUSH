/**
 * Removes inline Markdown syntax for crisp plain-text previews and notifications.
 */
export function stripMarkdownFormatting(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " [code] ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/^>\s?/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractMentionHandles(text: string): string[] {
  const matches = text.match(/(?:^|\s)(@[a-z0-9_]{2,24})\b/gi) ?? [];
  const unique = new Set<string>();
  for (const match of matches) {
    unique.add(match.trim().toLowerCase());
  }
  return Array.from(unique);
}
