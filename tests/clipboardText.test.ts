import test from "node:test";
import assert from "node:assert/strict";
import { formatQuotedReplyText } from "../src/lib/clipboardText.ts";

test("formatQuotedReplyText formats blockquote preview and handles empty content", () => {
  assert.equal(formatQuotedReplyText("Elena", "Ship it!"), "> **Elena**: Ship it!");
  assert.equal(formatQuotedReplyText("Marcus", "   "), "> **Marcus**: [Media]");
});
