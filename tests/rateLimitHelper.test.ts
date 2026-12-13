import test from "node:test";
import assert from "node:assert/strict";
import { SlidingWindowLimiter } from "../src/lib/rateLimitHelper.ts";

test("SlidingWindowLimiter enforces max requests within time window", () => {
  const limiter = new SlidingWindowLimiter(2, 1000);
  assert.equal(limiter.allow("u1", 100), true);
  assert.equal(limiter.allow("u1", 200), true);
  assert.equal(limiter.allow("u1", 300), false);
  assert.equal(limiter.allow("u1", 1200), true);
});
