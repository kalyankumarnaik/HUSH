import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateSplitShares,
  isValidDisplayName,
  isValidHandle,
  isValidSplitAmount,
  normalizeHandle,
  sanitizeRoomTitle,
} from "../src/lib/validation.ts";

test("normalizeHandle and isValidHandle handle prefixes and bounds", () => {
  assert.equal(normalizeHandle("  Elena_R "), "@elena_r");
  assert.equal(isValidHandle("elena_r"), true);
  assert.equal(isValidHandle("@ab"), false);
  assert.equal(isValidHandle("@bad-handle!"), false);
});

test("isValidDisplayName enforces min and max length", () => {
  assert.equal(isValidDisplayName("A"), false);
  assert.equal(isValidDisplayName("Maya Lin"), true);
  assert.equal(isValidDisplayName("x".repeat(49)), false);
});

test("sanitizeRoomTitle collapses whitespace and caps length", () => {
  assert.equal(sanitizeRoomTitle("  Sprint\n\tSync   Room  "), "Sprint Sync Room");
  assert.equal(sanitizeRoomTitle("Very long ephemeral room title", 10), "Very long");
});

test("calculateSplitShares distributes cents evenly without rounding drift", () => {
  assert.equal(isValidSplitAmount(0), false);
  assert.equal(isValidSplitAmount(100), true);
  const shares = calculateSplitShares(10, 3);
  assert.deepEqual(shares, [3.34, 3.33, 3.33]);
  assert.deepEqual(calculateSplitShares(-5, 2), []);
});
