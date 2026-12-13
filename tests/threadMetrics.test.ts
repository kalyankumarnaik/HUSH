import test from "node:test";
import assert from "node:assert/strict";
import { summarizeThreadReplies } from "../src/lib/threadMetrics.ts";

test("summarizeThreadReplies handles empty and active sub-threads", () => {
  assert.equal(summarizeThreadReplies([]).label, "Reply in thread");
  const stats = summarizeThreadReplies([
    { senderId: "u1", createdAt: "2026-12-13T10:00:00Z" },
    { senderId: "u2", createdAt: "2026-12-13T10:05:00Z" },
    { senderId: "u1", createdAt: "2026-12-13T10:06:00Z" },
  ]);
  assert.equal(stats.count, 3);
  assert.equal(stats.uniqueParticipants, 2);
  assert.equal(stats.label, "3 replies");
});
