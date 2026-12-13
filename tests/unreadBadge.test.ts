import test from "node:test";
import assert from "node:assert/strict";
import { capBadgeCount, formatUnreadDigestLabel } from "../src/lib/unreadBadge.ts";

test("capBadgeCount handles zero, normal, and overflow values", () => {
  assert.equal(capBadgeCount(0), "");
  assert.equal(capBadgeCount(12), "12");
  assert.equal(capBadgeCount(145, 99), "99+");
});

test("formatUnreadDigestLabel formats calm unread status text", () => {
  assert.equal(formatUnreadDigestLabel(0), "All caught up");
  assert.equal(formatUnreadDigestLabel(1), "1 unread note");
  assert.equal(formatUnreadDigestLabel(16), "16 unread digest");
});
