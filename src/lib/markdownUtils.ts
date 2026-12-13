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

export function countWords(text: string): number {
  const plain = stripMarkdownFormatting(text);
  if (!plain) return 0;
  return plain.split(/\s+/).filter(Boolean).length;
}

export function estimateReadingTimeSeconds(text: string, wordsPerMinute = 200): number {
  const words = countWords(text);
  if (words === 0) return 0;
  const safeWpm = Math.max(60, wordsPerMinute);
  return Math.max(1, Math.ceil((words / safeWpm) * 60));
}
