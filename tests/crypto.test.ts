import test from "node:test";
import assert from "node:assert/strict";
import {
  buildEncryptionMeta,
  buildThreadHash,
  formatSafetyFingerprint,
  isValidSafetyFingerprint,
  sha256Hex,
  shortKeyId,
} from "../src/lib/crypto.ts";

test("buildEncryptionMeta produces deterministic cipher metadata", () => {
  const ts = "2026-12-10T10:00:00.000Z";
  const a = buildEncryptionMeta("conv-1", "user-1", "Hello calm world", ts, true);
  const b = buildEncryptionMeta("conv-1", "user-1", "Hello calm world", ts, true);

  assert.equal(a.algorithm, "X25519-ChaCha20-Poly1305");
  assert.equal(a.hash, b.hash);
  assert.equal(a.keyId, b.keyId);
  assert.equal(a.verified, true);
  assert.match(a.hash, /^sha256:/);
});

test("buildThreadHash differs across different replies", () => {
  const h1 = buildThreadHash("msg-1", "user-1", "First reply", "2026-12-10T10:00:00Z");
  const h2 = buildThreadHash("msg-1", "user-1", "Second reply", "2026-12-10T10:00:00Z");

  assert.match(h1, /^sha256:[0-9a-f]{12}$/);
  assert.notEqual(h1, h2);
});

test("formatSafetyFingerprint formats 12 uppercase 4-char hex blocks", () => {
  const fp = formatSafetyFingerprint("dm-elena:keys");
  const blocks = fp.split(" ");
  assert.equal(blocks.length, 12);
  for (const block of blocks) {
    assert.match(block, /^[0-9A-F]{4}$/);
  }
});

test("sha256Hex returns 64-char hex digest", async () => {
  const digest = await sha256Hex("hush-e2ee-test");
  assert.match(digest, /^[0-9a-f]{64}$/);
});

test("isValidSafetyFingerprint validates 12-block uppercase hex fingerprints", () => {
  const fp = formatSafetyFingerprint("dm-marcus:keys");
  assert.equal(isValidSafetyFingerprint(fp), true);
  assert.equal(isValidSafetyFingerprint("ABCD EF01"), false);
  assert.equal(isValidSafetyFingerprint(fp.toLowerCase()), false);
});

test("shortKeyId abbreviates long identifiers while preserving short ids", () => {
  assert.equal(shortKeyId("hush_1234"), "hush_1234");
  assert.equal(shortKeyId("hush_1234567890abcd"), "hush_1…abcd");
});
