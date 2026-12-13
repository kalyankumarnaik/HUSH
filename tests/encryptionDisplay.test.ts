import test from "node:test";
import assert from "node:assert/strict";
import { chunkFingerprintRows, formatCipherLabel } from "../src/lib/encryptionDisplay.ts";

test("chunkFingerprintRows splits fingerprint blocks into display rows", () => {
  const rows = chunkFingerprintRows("A1 B2 C3 D4 E5 F6 G7 H8", 4);
  assert.deepEqual(rows, ["A1 B2 C3 D4", "E5 F6 G7 H8"]);
  assert.equal(formatCipherLabel(""), "X25519-ChaCha20-Poly1305");
});
