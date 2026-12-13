import test from "node:test";
import assert from "node:assert/strict";
import { summarizeCallLogs } from "../src/lib/callHistoryStats.ts";

test("summarizeCallLogs aggregates total calls, missed count, and duration", () => {
  const stats = summarizeCallLogs([
    { direction: "outgoing", durationSeconds: 120 },
    { direction: "missed", durationSeconds: 0 },
    { direction: "incoming", durationSeconds: 45 },
  ]);
  assert.deepEqual(stats, { total: 3, missed: 1, totalDurationSeconds: 165 });
});
