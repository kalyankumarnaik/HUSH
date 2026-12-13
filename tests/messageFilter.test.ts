import test from "node:test";
import assert from "node:assert/strict";
import { filterMessages } from "../src/lib/messageFilter.ts";

test("filterMessages filters by unread, silent, senderId, and micro-app flags", () => {
  const msgs = [
    { senderId: "u1", unread: true, silent: true, hasMicroApp: false },
    { senderId: "u2", unread: false, silent: false, hasMicroApp: true },
  ];
  assert.equal(filterMessages(msgs, { unreadOnly: true, silentOnly: true }).length, 1);
  assert.equal(filterMessages(msgs, { microAppsOnly: true })[0].senderId, "u2");
});
