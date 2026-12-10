import test from "node:test";
import assert from "node:assert/strict";
import { formatCountdown, formatScheduledLabel } from "../src/lib/formatters.ts";

test("formatCountdown returns expired at zero", () => {
  const now = Date.UTC(2026, 11, 10, 12, 0, 0);
  const res = formatCountdown(new Date(now - 5000).toISOString(), now);
  assert.equal(res.expired, true);
  assert.equal(res.label, "00:00:00");
  assert.equal(res.urgent, true);
});

test("formatCountdown marks sub-5-minute rooms as urgent", () => {
  const now = Date.UTC(2026, 11, 10, 12, 0, 0);
  const res = formatCountdown(new Date(now + 125_000).toISOString(), now);
  assert.equal(res.expired, false);
  assert.equal(res.urgent, true);
  assert.equal(res.label, "02m 05s");
});

test("formatCountdown formats multi-day rooms", () => {
  const now = Date.UTC(2026, 11, 10, 12, 0, 0);
  const res = formatCountdown(
    new Date(now + (2 * 86400 + 3 * 3600 + 15 * 60) * 1000).toISOString(),
    now
  );
  assert.equal(res.expired, false);
  assert.equal(res.urgent, false);
  assert.equal(res.label, "2d 3h 15m");
});

test("formatScheduledLabel handles invalid date gracefully", () => {
  assert.equal(formatScheduledLabel("not-a-date"), "Scheduled");
});
