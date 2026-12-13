import test from "node:test";
import assert from "node:assert/strict";
import {
  countDigestHighlights,
  formatDigestHeadline,
} from "../src/lib/digestFormatter.ts";

test("countDigestHighlights and formatDigestHeadline summarize digest totals", () => {
  assert.equal(countDigestHighlights({ decisions: 2, actionItems: 3, sharedLinks: 1 }), 6);
  assert.equal(formatDigestHeadline(0), "Recent thread activity");
  assert.equal(formatDigestHeadline(16), "16 unread messages summarized");
});
