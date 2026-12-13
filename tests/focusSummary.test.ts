import test from "node:test";
import assert from "node:assert/strict";
import { getFocusModeDescription, shouldSuppressPing } from "../src/lib/focusSummary.ts";

test("shouldSuppressPing respects focus mode and silent ping flag", () => {
  assert.equal(shouldSuppressPing("active", false), false);
  assert.equal(shouldSuppressPing("active", true), true);
  assert.equal(shouldSuppressPing("quiet_hours", false), true);
  assert.equal(shouldSuppressPing("stealth", false), true);
});

test("getFocusModeDescription returns human-readable policy strings", () => {
  assert.match(getFocusModeDescription("stealth"), /Zero alerts/);
});
