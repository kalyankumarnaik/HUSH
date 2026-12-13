import test from "node:test";
import assert from "node:assert/strict";
import { computePollBreakdown } from "../src/lib/pollStats.ts";

test("computePollBreakdown calculates percentages, unique voters, and ties", () => {
  const result = computePollBreakdown([
    { id: "a", label: "Friday", voterIds: ["u1", "u2"] },
    { id: "b", label: "Monday", voterIds: ["u2", "u3"] },
    { id: "c", label: "Tuesday", voterIds: [] },
  ]);

  assert.equal(result.totalVotes, 4);
  assert.equal(result.uniqueVoters, 3);
  assert.equal(result.items[0].percent, 50);
  assert.deepEqual(result.leadingOptionIds, ["a", "b"]);
});
