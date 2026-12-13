import test from "node:test";
import assert from "node:assert/strict";
import { getInitials, pickAvatarColor } from "../src/lib/avatarColor.ts";

test("pickAvatarColor returns deterministic hex color from Blue palette", () => {
  const c1 = pickAvatarColor("elena@hush");
  const c2 = pickAvatarColor("elena@hush");
  assert.equal(c1, c2);
  assert.match(c1, /^#[0-9A-F]{6}$/);
});

test("getInitials derives uppercase 1-2 character initials cleanly", () => {
  assert.equal(getInitials("Elena Rostova"), "ER");
  assert.equal(getInitials("Hush"), "HU");
  assert.equal(getInitials("   "), "?");
});
