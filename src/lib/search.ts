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

/**
 * Splits `text` into plain and matched segments for safe highlight rendering.
 */
export function highlightQuerySegments(text: string, query: string): SearchSegment[] {
  const needle = query.trim();
  if (!needle || !text) {
    return text ? [{ text, match: false }] : [];
  }

  const lowerText = text.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  const segments: SearchSegment[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    const matchIndex = lowerText.indexOf(lowerNeedle, cursor);
    if (matchIndex === -1) {
      segments.push({ text: text.slice(cursor), match: false });
      break;
    }
    if (matchIndex > cursor) {
      segments.push({ text: text.slice(cursor, matchIndex), match: false });
    }
    segments.push({
      text: text.slice(matchIndex, matchIndex + needle.length),
      match: true,
    });
    cursor = matchIndex + needle.length;
  }

  return segments;
}
