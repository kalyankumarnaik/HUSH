import test from "node:test";
import assert from "node:assert/strict";
import {
  formatCountdown,
  formatFileSize,
  formatRelativeTime,
  formatScheduledLabel,
  truncateText,
} from "../src/lib/formatters.ts";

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

test("formatRelativeTime formats seconds, minutes, hours, and days", () => {
  const now = Date.UTC(2026, 11, 13, 12, 0, 0);
  assert.equal(formatRelativeTime("invalid", now), "");
  assert.equal(formatRelativeTime(new Date(now - 20_000).toISOString(), now), "Just now");
  assert.equal(formatRelativeTime(new Date(now - 5 * 60_000).toISOString(), now), "5m ago");
  assert.equal(formatRelativeTime(new Date(now - 3 * 3600_000).toISOString(), now), "3h ago");
  assert.equal(formatRelativeTime(new Date(now - 86400_000).toISOString(), now), "Yesterday");
  assert.equal(formatRelativeTime(new Date(now - 4 * 86400_000).toISOString(), now), "4d ago");
});

test("formatFileSize converts bytes to human-readable units", () => {
  assert.equal(formatFileSize(0), "0 B");
  assert.equal(formatFileSize(-10), "0 B");
  assert.equal(formatFileSize(512), "512 B");
  assert.equal(formatFileSize(1536), "1.5 KB");
  assert.equal(formatFileSize(2 * 1024 * 1024), "2.0 MB");
});

test("truncateText preserves short text and trims overflow cleanly", () => {
  assert.equal(truncateText("  hello world  ", 20), "hello world");
  assert.equal(truncateText("Hello Hush team", 10), "Hello Hus…");
  assert.equal(truncateText("Hello", 0), "");
});
