import test from "node:test";
import assert from "node:assert/strict";
import { getRoomProgressPercent, getRoomStatusLabel } from "../src/lib/roomLifecycle.ts";

test("getRoomProgressPercent computes elapsed room lifetime safely", () => {
  const start = Date.UTC(2026, 11, 13, 10, 0, 0);
  const end = start + 3600_000;
  assert.equal(getRoomProgressPercent(new Date(start).toISOString(), new Date(end).toISOString(), start + 1800_000), 50);
  assert.equal(getRoomProgressPercent("bad", "bad", start), 100);
});

test("getRoomStatusLabel distinguishes Active, Expiring Soon, and Expired", () => {
  const now = Date.UTC(2026, 11, 13, 10, 0, 0);
  assert.equal(getRoomStatusLabel(new Date(now + 3600_000).toISOString(), now), "Active");
  assert.equal(getRoomStatusLabel(new Date(now + 300_000).toISOString(), now), "Expiring Soon");
  assert.equal(getRoomStatusLabel(new Date(now - 1000).toISOString(), now), "Expired");
});
