import test from "node:test";
import assert from "node:assert/strict";
import {
  computeInitials,
  generateKeyFingerprint,
  hashPassword,
  verifyPassword,
} from "../src/lib/serverAuth.ts";

test("computeInitials extracts two-letter uppercase initials", () => {
  assert.equal(computeInitials("Kalyan Rao"), "KR");
  assert.equal(computeInitials("Elena"), "EL");
  assert.equal(computeInitials("  "), "HU");
});

test("generateKeyFingerprint formats 4-block uppercase hex string", () => {
  const fp = generateKeyFingerprint("test-seed-1");
  assert.match(fp, /^[0-9A-F]{4} [0-9A-F]{4} [0-9A-F]{4} [0-9A-F]{4}$/);
});

test("hashPassword and verifyPassword validate matching passwords only", () => {
  const hashed = hashPassword("StrongPass!123");
  assert.equal(verifyPassword("StrongPass!123", hashed), true);
  assert.equal(verifyPassword("WrongPass!123", hashed), false);
  assert.equal(verifyPassword("StrongPass!123", "malformed"), false);
});
