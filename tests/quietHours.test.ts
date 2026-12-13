import test from "node:test";
import assert from "node:assert/strict";
import {
  formatQuietWindow,
  isWithinQuietHours,
  parseClockMinutes,
} from "../src/lib/quietHours.ts";

test("parseClockMinutes validates HH:MM bounds", () => {
  assert.equal(parseClockMinutes("22:30"), 22 * 60 + 30);
  assert.equal(parseClockMinutes("24:00"), null);
  assert.equal(parseClockMinutes("bad"), null);
});

test("isWithinQuietHours handles daytime and overnight windows", () => {
  assert.equal(isWithinQuietHours(23 * 60, 22 * 60, 7 * 60), true);
  assert.equal(isWithinQuietHours(6 * 60 + 30, 22 * 60, 7 * 60), true);
  assert.equal(isWithinQuietHours(12 * 60, 22 * 60, 7 * 60), false);
  assert.equal(formatQuietWindow("22:00", "07:00"), "22:00 – 07:00");
});
