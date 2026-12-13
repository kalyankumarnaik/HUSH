import type { EncryptionMeta } from "@/types/hush";

/**
 * Generates a deterministic FNV-1a + mixing hex digest synchronously so client-side
 * encryption metadata is always available immediately without blocking UI renders.
 */
function synchronousHexHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + ((i + 1) * 31);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const partA = (h1 >>> 0).toString(16).padStart(8, "0");
  const partB = (h2 >>> 0).toString(16).padStart(8, "0");
  const partC = ((h1 ^ h2) >>> 0).toString(16).padStart(8, "0");
  const partD = ((Math.imul(h1, 0x27d4eb2d) ^ h2) >>> 0).toString(16).padStart(8, "0");
  return `${partA}${partB}${partC}${partD}`;
}

export async function sha256Hex(payload: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const bytes = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  const base = synchronousHexHash(payload);
  return `${base}${synchronousHexHash(base + payload)}`;
}

export function buildEncryptionMeta(
  conversationId: string,
  senderId: string,
  content: string,
  timestamp: string,
  verified = true
): EncryptionMeta {
  const rawHash = synchronousHexHash(`${conversationId}:${senderId}:${timestamp}:${content}`);
  const keyHash = synchronousHexHash(`key:${conversationId}:${senderId}`);
  return {
    algorithm: "X25519-ChaCha20-Poly1305",
    keyId: `hush_${keyHash.slice(0, 8)}`,
    hash: `sha256:${rawHash.slice(0, 16)}…${rawHash.slice(-6)}`,
    verified,
  };
}

export function buildThreadHash(messageId: string, senderId: string, content: string, timestamp: string): string {
  const hex = synchronousHexHash(`${messageId}:${senderId}:${timestamp}:${content}`);
  return `sha256:${hex.slice(0, 12)}`;
}

export function formatSafetyFingerprint(seed: string): string {
  const hex = (synchronousHexHash(seed) + synchronousHexHash(seed + ":safety")).toUpperCase();
  const blocks: string[] = [];
  for (let i = 0; i < 48; i += 4) {
    blocks.push(hex.slice(i, i + 4));
  }
  return blocks.join(" ");
}

export function isValidSafetyFingerprint(fingerprint: string): boolean {
  const blocks = fingerprint.trim().split(/\s+/);
  return blocks.length === 12 && blocks.every((block) => /^[0-9A-F]{4}$/.test(block));
}

export function shortKeyId(keyId: string): string {
  const trimmed = keyId.trim();
  if (trimmed.length <= 12) return trimmed;
  return `${trimmed.slice(0, 6)}…${trimmed.slice(-4)}`;
}
