import test from "node:test";
import assert from "node:assert/strict";
import { summarizeReactions } from "../src/lib/reactionSummary.ts";

test("summarizeReactions deduplicates users per emoji and sorts by count", () => {
  const summary = summarizeReactions([
    { emoji: "👍", userId: "u1" },
    { emoji: "❤️", userId: "u1" },
    { emoji: "❤️", userId: "u2" },
    { emoji: "👍", userId: "u1" },
  ]);
  assert.deepEqual(summary, [
    { emoji: "❤️", count: 2, userIds: ["u1", "u2"] },
    { emoji: "👍", count: 1, userIds: ["u1"] },
  ]);
});
