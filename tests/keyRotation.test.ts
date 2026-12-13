import test from "node:test";
import assert from "node:assert/strict";
import { getKeyAgeDays, shouldRotateSafetyKey } from "../src/lib/keyRotation.ts";

test("getKeyAgeDays and shouldRotateSafetyKey flag old safety keys", () => {
  const now = Date.UTC(2026, 11, 13, 12, 0, 0);
  const hundredDaysAgo = new Date(now - 100 * 86_400_000).toISOString();
  const tenDaysAgo = new Date(now - 10 * 86_400_000).toISOString();

  assert.equal(getKeyAgeDays(hundredDaysAgo, now), 100);
  assert.equal(shouldRotateSafetyKey(hundredDaysAgo, 90, now), true);
  assert.equal(shouldRotateSafetyKey(tenDaysAgo, 90, now), false);
});
