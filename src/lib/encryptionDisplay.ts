export function formatCipherLabel(algorithm: string): string {
  return algorithm.trim() || "X25519-ChaCha20-Poly1305";
}

export function chunkFingerprintRows(fingerprint: string, blocksPerRow = 4): string[] {
  const blocks = fingerprint.trim().split(/\s+/).filter(Boolean);
  if (blocks.length === 0) return [];
  const rows: string[] = [];
  const step = Math.max(1, blocksPerRow);
  for (let i = 0; i < blocks.length; i += step) {
    rows.push(blocks.slice(i, i + step).join(" "));
  }
  return rows;
}
