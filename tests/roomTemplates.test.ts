import test from "node:test";
import assert from "node:assert/strict";
import {
  computeExpiryTimestamp,
  getRoomTemplate,
  isRoomExpiringSoon,
  ROOM_TEMPLATES,
} from "../src/lib/roomTemplates.ts";

test("ROOM_TEMPLATES exposes 1h, 24h, and 7d presets", () => {
  assert.deepEqual(
    ROOM_TEMPLATES.map((t) => t.durationHours),
    [1, 24, 168]
  );
  assert.equal(getRoomTemplate("sprint-sync")?.durationHours, 1);
  assert.equal(getRoomTemplate("unknown"), undefined);
});

test("computeExpiryTimestamp computes ISO expiration offset cleanly", () => {
  const now = Date.UTC(2026, 11, 13, 10, 0, 0);
  const iso = computeExpiryTimestamp(24, now);
  assert.equal(iso, new Date(now + 24 * 3600_000).toISOString());
});

test("isRoomExpiringSoon flags rooms within threshold and ignores expired/invalid", () => {
  const now = Date.UTC(2026, 11, 13, 10, 0, 0);
  assert.equal(isRoomExpiringSoon(new Date(now + 10 * 60_000).toISOString(), now, 15), true);
  assert.equal(isRoomExpiringSoon(new Date(now + 30 * 60_000).toISOString(), now, 15), false);
  assert.equal(isRoomExpiringSoon(new Date(now - 60_000).toISOString(), now, 15), false);
  assert.equal(isRoomExpiringSoon("invalid", now), false);
});
