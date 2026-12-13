import test from "node:test";
import assert from "node:assert/strict";
import { summarizeConversationMessages } from "../src/lib/messageStats.ts";

test("summarizeConversationMessages aggregates message counts cleanly", () => {
  const stats = summarizeConversationMessages([
    { unread: true, silent: true },
    { unread: true, hasMicroApp: true },
    { unread: false },
  ]);
  assert.deepEqual(stats, { total: 3, unread: 2, silent: 1, microApps: 1 });
});
