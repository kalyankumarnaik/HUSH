import test from "node:test";
import assert from "node:assert/strict";
import {
  buildConversationAriaLabel,
  buildReadStatusAriaLabel,
} from "../src/lib/accessibility.ts";

test("buildConversationAriaLabel formats descriptive screen-reader labels", () => {
  assert.equal(
    buildConversationAriaLabel({ title: "Sprint Sync", kind: "room", unreadCount: 4 }),
    "Hush Room: Sprint Sync, 4 unread"
  );
  assert.equal(
    buildConversationAriaLabel({ title: "Elena" }),
    "Direct chat: Elena, no unread messages"
  );
  assert.equal(buildReadStatusAriaLabel(true), "Message read");
});
