import test from "node:test";
import assert from "node:assert/strict";
import { hasSendableContent, normalizeDraftText } from "../src/lib/composerDraft.ts";

test("normalizeDraftText and hasSendableContent validate composer payloads", () => {
  assert.equal(normalizeDraftText("  hi\r\nthere  "), "hi\nthere");
  assert.equal(hasSendableContent("   ", 0), false);
  assert.equal(hasSendableContent("   ", 1), true);
  assert.equal(hasSendableContent("hello", 0), true);
});
