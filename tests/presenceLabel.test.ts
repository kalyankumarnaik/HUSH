import test from "node:test";
import assert from "node:assert/strict";
import { formatPresenceStatus } from "../src/lib/presenceLabel.ts";

test("formatPresenceStatus respects per-contact privacy override", () => {
  assert.equal(
    formatPresenceStatus({ online: true, shareOnlinePresence: false }),
    "Presence hidden"
  );
  assert.equal(
    formatPresenceStatus({ online: true, shareOnlinePresence: true }),
    "Online"
  );
  assert.equal(
    formatPresenceStatus({ online: false, shareOnlinePresence: true, lastSeenLabel: "5m ago" }),
    "Last seen 5m ago"
  );
});
