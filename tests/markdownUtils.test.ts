import test from "node:test";
import assert from "node:assert/strict";
import {
  countWords,
  estimateReadingTimeSeconds,
  extractMentionHandles,
  stripMarkdownFormatting,
} from "../src/lib/markdownUtils.ts";

test("stripMarkdownFormatting removes emphasis, links, quotes, and inline code", () => {
  const raw = "> **Decision:** Ship [Hush](https://hush.app) `v1.0` today";
  assert.equal(stripMarkdownFormatting(raw), "Decision: Ship Hush v1.0 today");
});

test("extractMentionHandles returns unique lowercased @handles", () => {
  const handles = extractMentionHandles("Ping @Elena_R and @marcus, also @elena_r.");
  assert.deepEqual(handles, ["@elena_r", "@marcus"]);
});

test("countWords and estimateReadingTimeSeconds compute bounds safely", () => {
  assert.equal(countWords("   "), 0);
  assert.equal(estimateReadingTimeSeconds(""), 0);
  assert.equal(countWords("**Two** words"), 2);
  assert.ok(estimateReadingTimeSeconds("hello world") >= 1);
});
