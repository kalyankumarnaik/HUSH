import test from "node:test";
import assert from "node:assert/strict";
import {
  HUSH_APP_NAME,
  HUSH_DIGEST_RECENT_LIMIT,
  HUSH_MAX_MESSAGE_LENGTH,
  HUSH_TAGLINE,
} from "../src/lib/constants.ts";

test("Hush application constants expose expected brand metadata and bounds", () => {
  assert.equal(HUSH_APP_NAME, "Hush");
  assert.equal(HUSH_TAGLINE, "Speak freely. Stay focused.");
  assert.ok(HUSH_MAX_MESSAGE_LENGTH >= 1000);
  assert.equal(HUSH_DIGEST_RECENT_LIMIT, 15);
});
