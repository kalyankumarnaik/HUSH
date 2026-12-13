import test from "node:test";
import assert from "node:assert/strict";
import { createArchivedRoomRecord } from "../src/lib/roomArchive.ts";

test("createArchivedRoomRecord normalizes wiped room archive metadata", () => {
  const now = Date.UTC(2026, 11, 13, 18, 0, 0);
  const record = createArchivedRoomRecord("room-1", "  Sprint Sync ", 14, now);
  assert.equal(record.title, "Sprint Sync");
  assert.equal(record.wipedMessageCount, 14);
  assert.equal(record.expiredAtIso, new Date(now).toISOString());
});
