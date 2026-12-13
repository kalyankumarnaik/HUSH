import test from "node:test";
import assert from "node:assert/strict";
import { formatElapsedSeconds, isWithinWindowMs } from "../src/lib/timeWindow.ts";

test("isWithinWindowMs and formatElapsedSeconds handle intervals accurately", () => {
  assert.equal(isWithinWindowMs(1000, 1500, 600), true);
  assert.equal(isWithinWindowMs(1000, 2000, 600), false);
  assert.equal(formatElapsedSeconds(45), "45s");
  assert.equal(formatElapsedSeconds(120), "2m");
  assert.equal(formatElapsedSeconds(125), "2m 5s");
});
