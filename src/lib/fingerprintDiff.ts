export function compareFingerprintBlocks(
  expected: string,
  actual: string
): { match: boolean; mismatchIndices: number[] } {
  const a = expected.trim().toUpperCase().split(/\s+/).filter(Boolean);
  const b = actual.trim().toUpperCase().split(/\s+/).filter(Boolean);
  const len = Math.max(a.length, b.length);
  const mismatchIndices: number[] = [];

  for (let i = 0; i < len; i += 1) {
    if (a[i] !== b[i]) {
      mismatchIndices.push(i);
    }
  }
  return {
    match: len > 0 && mismatchIndices.length === 0,
    mismatchIndices,
  };
}
