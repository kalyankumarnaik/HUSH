import test from "node:test";
import assert from "node:assert/strict";
import { sortContacts } from "../src/lib/contactSort.ts";

test("sortContacts prioritizes pinned, then online, then alphabetical name", () => {
  const sorted = sortContacts([
    { name: "Zoe", online: true },
    { name: "Marcus", online: false, pinned: true },
    { name: "Elena", online: true },
    { name: "Alex", online: false },
  ]);
  assert.deepEqual(
    sorted.map((c) => c.name),
    ["Marcus", "Elena", "Zoe", "Alex"]
  );
});
