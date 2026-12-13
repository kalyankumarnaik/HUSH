export function extractAtMentionQuery(textBeforeCursor: string): string | null {
  const match = textBeforeCursor.match(/(?:^|\s)@([a-z0-9_]{0,24})$/i);
  return match ? match[1].toLowerCase() : null;
}
