export function formatQuotedReplyText(authorName: string, content: string, maxChars = 140): string {
  const cleanContent = content.replace(/\s+/g, " ").trim();
  const clipped =
    cleanContent.length > maxChars
      ? `${cleanContent.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`
      : cleanContent;
  return `> **${authorName.trim() || "Unknown"}**: ${clipped || "[Media]"}`;
}
