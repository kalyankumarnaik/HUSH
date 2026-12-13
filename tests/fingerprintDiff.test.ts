import test from "node:test";
import assert from "node:assert/strict";
import { compareFingerprintBlocks } from "../src/lib/fingerprintDiff.ts";

test("compareFingerprintBlocks identifies matching and mismatched blocks", () => {
  assert.deepEqual(compareFingerprintBlocks("AAAA BBBB", "aaaa bbbb"), {
    match: true,
    mismatchIndices: [],
  });
  assert.deepEqual(compareFingerprintBlocks("AAAA BBBB CCCC", "AAAA XXXX CCCC"), {
    match: false,
    mismatchIndices: [1],
  });
});
