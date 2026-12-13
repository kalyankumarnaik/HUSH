import test from "node:test";
import assert from "node:assert/strict";
import { resolveNotificationMode } from "../src/lib/notificationPolicy.ts";

test("resolveNotificationMode handles stealth, silent pings, quiet hours, and active mode", () => {
  assert.equal(resolveNotificationMode({ focusMode: "stealth" }), "suppressed");
  assert.equal(resolveNotificationMode({ focusMode: "active", silentMessage: true }), "silent_badge");
  assert.equal(resolveNotificationMode({ focusMode: "quiet_hours" }), "silent_badge");
  assert.equal(resolveNotificationMode({ focusMode: "active", inQuietHours: true }), "silent_badge");
  assert.equal(resolveNotificationMode({ focusMode: "active" }), "sound_and_banner");
});
