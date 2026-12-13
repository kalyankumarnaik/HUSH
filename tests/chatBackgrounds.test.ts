import test from "node:test";
import assert from "node:assert/strict";
import {
  BACKGROUND_PRESETS,
  isSafeCssImageUrl,
  resolveChatBackgroundStyle,
} from "../src/lib/chatBackgrounds.ts";

test("BACKGROUND_PRESETS includes Soft Wave and Indigo Frost presets", () => {
  const ids = BACKGROUND_PRESETS.map((preset) => preset.id);
  assert.ok(ids.includes("soft-wave"));
  assert.ok(ids.includes("indigo-frost"));
});

test("resolveChatBackgroundStyle falls back to Classic Blue on unknown preset", () => {
  const resolved = resolveChatBackgroundStyle({
    kind: "preset",
    value: "non-existent",
  });
  assert.deepEqual(resolved, BACKGROUND_PRESETS[0].style);
});

test("isSafeCssImageUrl accepts data:image and https URLs and rejects unsafe strings", () => {
  assert.equal(isSafeCssImageUrl("data:image/png;base64,AAA"), true);
  assert.equal(isSafeCssImageUrl("https://cdn.example.com/bg.webp"), true);
  assert.equal(isSafeCssImageUrl("javascript:alert(1)"), false);
  assert.equal(isSafeCssImageUrl('https://evil.com/a");background:red'), false);
});

test("resolveChatBackgroundStyle blocks unsafe custom image URLs", () => {
  const resolved = resolveChatBackgroundStyle({
    kind: "image",
    value: 'bad"url(1)',
  });
  assert.deepEqual(resolved, BACKGROUND_PRESETS[0].style);
});
