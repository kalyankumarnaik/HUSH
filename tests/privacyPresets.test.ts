import test from "node:test";
import assert from "node:assert/strict";
import {
  getPrivacyPreset,
  mergePrivacySettings,
  PRIVACY_PRESETS,
  summarizePrivacyLevel,
} from "../src/lib/privacyPresets.ts";

test("PRIVACY_PRESETS covers open, balanced, and stealth levels", () => {
  assert.deepEqual(
    PRIVACY_PRESETS.map((p) => p.id),
    ["open", "balanced", "stealth"]
  );
});

test("getPrivacyPreset returns cloned settings object", () => {
  const a = getPrivacyPreset("stealth");
  a.shareOnlinePresence = true;
  assert.equal(getPrivacyPreset("stealth").shareOnlinePresence, false);
});

test("mergePrivacySettings and summarizePrivacyLevel compute overrides cleanly", () => {
  const open = getPrivacyPreset("open");
  const quiet = mergePrivacySettings(open, { sendTypingIndicators: false });
  assert.equal(summarizePrivacyLevel(open), "open");
  assert.equal(summarizePrivacyLevel(quiet), "balanced");
  assert.equal(summarizePrivacyLevel(getPrivacyPreset("stealth")), "stealth");
});
