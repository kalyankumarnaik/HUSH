import test from "node:test";
import assert from "node:assert/strict";
import { shouldGroupConsecutiveMessages } from "../src/lib/messageGrouping.ts";

test("shouldGroupConsecutiveMessages groups same sender within 5-minute window", () => {
  const base = Date.UTC(2026, 11, 13, 10, 0, 0);
  const m1 = { senderId: "u1", createdAt: new Date(base).toISOString(), status: "read" };
  const m2 = { senderId: "u1", createdAt: new Date(base + 120_000).toISOString(), status: "read" };
  const m3 = { senderId: "u2", createdAt: new Date(base + 130_000).toISOString(), status: "read" };
  const m4 = { senderId: "u1", createdAt: new Date(base + 600_000).toISOString(), status: "read" };

  assert.equal(shouldGroupConsecutiveMessages(undefined, m1), false);
  assert.equal(shouldGroupConsecutiveMessages(m1, m2), true);
  assert.equal(shouldGroupConsecutiveMessages(m2, m3), false);
  assert.equal(shouldGroupConsecutiveMessages(m1, m4), false);
});
