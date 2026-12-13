import test from "node:test";
import assert from "node:assert/strict";
import { extractAtMentionQuery } from "../src/lib/handleSearch.ts";

test("extractAtMentionQuery detects active @mention prefix at cursor", () => {
  assert.equal(extractAtMentionQuery("Hey @el"), "el");
  assert.equal(extractAtMentionQuery("@"), "");
  assert.equal(extractAtMentionQuery("email@domain.com"), null);
});
