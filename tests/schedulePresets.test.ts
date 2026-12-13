import test from "node:test";
import assert from "node:assert/strict";
import {
  getInHoursIso,
  getNextMorningIso,
  isFutureScheduleTimestamp,
} from "../src/lib/schedulePresets.ts";

test("getInHoursIso and isFutureScheduleTimestamp validate future schedules", () => {
  const now = Date.UTC(2026, 11, 13, 12, 0, 0);
  const inTwoHours = getInHoursIso(2, now);
  assert.equal(isFutureScheduleTimestamp(inTwoHours, now), true);
  assert.equal(isFutureScheduleTimestamp(new Date(now - 1000).toISOString(), now), false);
  assert.equal(isFutureScheduleTimestamp("bad", now), false);
  assert.equal(isFutureScheduleTimestamp(getNextMorningIso(9, now), now), true);
});
