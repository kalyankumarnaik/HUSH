import test from "node:test";
import assert from "node:assert/strict";
import { formatTypingUsers } from "../src/lib/typingIndicator.ts";

test("formatTypingUsers formats 0, 1, 2, and 3+ typers cleanly", () => {
  assert.equal(formatTypingUsers([]), "");
  assert.equal(formatTypingUsers(["Elena"]), "Elena is typing…");
  assert.equal(formatTypingUsers(["Elena", "Marcus"]), "Elena and Marcus are typing…");
  assert.equal(formatTypingUsers(["Elena", "Marcus", "Maya"]), "Elena and 2 others are typing…");
});
