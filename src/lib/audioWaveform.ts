export function normalizeWaveformBars(samples: number[]): number[] {
  if (samples.length === 0) return [];
  const max = Math.max(...samples.map((s) => Math.abs(s)), 0);
  if (max === 0) return samples.map(() => 0.15);
  return samples.map((s) => Math.min(1, Math.max(0.12, Number((Math.abs(s) / max).toFixed(2)))));
}

export function resampleWaveform(samples: number[], targetCount = 24): number[] {
  if (targetCount <= 0) return [];
  if (samples.length === 0) return Array.from({ length: targetCount }, () => 0.2);

  return Array.from({ length: targetCount }, (_, i) => {
    const start = Math.floor((i * samples.length) / targetCount);
    const end = Math.max(start + 1, Math.floor(((i + 1) * samples.length) / targetCount));
    const slice = samples.slice(start, end);
    const avg = slice.reduce((sum, n) => sum + n, 0) / slice.length;
    return Number(avg.toFixed(2));
  });
}
