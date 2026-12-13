import test from "node:test";
import assert from "node:assert/strict";
import { createPrefixedId, hasIdPrefix } from "../src/lib/idGenerator.ts";

test("createPrefixedId sanitizes prefixes and produces recognizable IDs", () => {
  const id = createPrefixedId("MSG!", "abc123");
  assert.equal(id, "msg-abc123");
  assert.equal(hasIdPrefix(id, "msg"), true);
});
