import test from "node:test";
import assert from "node:assert/strict";
import { getChecklistProgress } from "../src/lib/taskProgress.ts";

test("getChecklistProgress handles empty and partial checklists", () => {
  assert.deepEqual(getChecklistProgress([]), {
    total: 0,
    completed: 0,
    remaining: 0,
    percent: 0,
    allDone: false,
  });

  const partial = getChecklistProgress([{ done: true }, { done: false }, { done: true }]);
  assert.equal(partial.completed, 2);
  assert.equal(partial.remaining, 1);
  assert.equal(partial.percent, 67);
  assert.equal(partial.allDone, false);
});
