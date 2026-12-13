import test from "node:test";
import assert from "node:assert/strict";
import { isValidRoomSlug, toRoomSlug } from "../src/lib/roomSlug.ts";

test("toRoomSlug and isValidRoomSlug format clean ephemeral room slugs", () => {
  const slug = toRoomSlug("  Weekend Trip! (Q4)  ");
  assert.equal(slug, "weekend-trip-q4");
  assert.equal(isValidRoomSlug(slug), true);
  assert.equal(isValidRoomSlug("bad slug!"), false);
});
