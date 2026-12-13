export interface ReactionEntry {
  emoji: string;
  userId: string;
}

export function summarizeReactions(
  reactions: ReactionEntry[]
): Array<{ emoji: string; count: number; userIds: string[] }> {
  const map = new Map<string, Set<string>>();
  for (const r of reactions) {
    if (!r.emoji) continue;
    let set = map.get(r.emoji);
    if (!set) {
      set = new Set<string>();
      map.set(r.emoji, set);
    }
    set.add(r.userId);
  }
  return Array.from(map.entries())
    .map(([emoji, users]) => ({
      emoji,
      count: users.size,
      userIds: Array.from(users),
    }))
    .sort((a, b) => b.count - a.count);
}
