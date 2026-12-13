export function formatTypingUsers(names: string[]): string {
  const cleaned = names.map((n) => n.trim()).filter(Boolean);
  if (cleaned.length === 0) return "";
  if (cleaned.length === 1) return `${cleaned[0]} is typing…`;
  if (cleaned.length === 2) return `${cleaned[0]} and ${cleaned[1]} are typing…`;
  return `${cleaned[0]} and ${cleaned.length - 1} others are typing…`;
}
