export interface SearchSegment {
  text: string;
  match: boolean;
}

/**
 * Scores a candidate text string against a query (higher is better; 0 means no match).
 */
export function scoreTextMatch(candidate: string, query: string): number {
  const normalizedCandidate = candidate.trim().toLowerCase();
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return 1;
  if (!normalizedCandidate) return 0;

  if (normalizedCandidate === normalizedQuery) return 100;
  if (normalizedCandidate.startsWith(normalizedQuery)) return 80;

  const index = normalizedCandidate.indexOf(normalizedQuery);
  if (index !== -1) {
    return Math.max(25, 65 - index);
  }

  return 0;
}

export function rankSearchCandidates<T>(
  items: T[],
  query: string,
  getText: (item: T) => string
): T[] {
  const trimmed = query.trim();
  if (!trimmed) return items;

  return items
    .map((item, idx) => ({ item, idx, score: scoreTextMatch(getText(item), trimmed) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.idx - b.idx)
    .map((entry) => entry.item);
}
