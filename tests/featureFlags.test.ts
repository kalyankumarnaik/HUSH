import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_FEATURE_FLAGS, resolveFeatureFlags } from "../src/lib/featureFlags.ts";

test("resolveFeatureFlags merges partial overrides over defaults", () => {
  assert.equal(DEFAULT_FEATURE_FLAGS.silentPing, true);
  const resolved = resolveFeatureFlags({ voiceNotes: false });
  assert.equal(resolved.voiceNotes, false);
  assert.equal(resolved.hushDigest, true);
});
