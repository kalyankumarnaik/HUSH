import test from "node:test";
import assert from "node:assert/strict";
import { formatCallDuration, summarizeCallOutcome } from "../src/lib/callDuration.ts";

test("formatCallDuration renders MM:SS and H:MM:SS cleanly", () => {
  assert.equal(formatCallDuration(-5), "00:00");
  assert.equal(formatCallDuration(75), "01:15");
  assert.equal(formatCallDuration(3661), "1:01:01");
});

test("summarizeCallOutcome describes missed, declined, and completed calls", () => {
  assert.equal(summarizeCallOutcome("missed"), "Missed call");
  assert.equal(summarizeCallOutcome("declined"), "Declined");
  assert.equal(summarizeCallOutcome("ended", 95), "Ended · 01:35");
});
