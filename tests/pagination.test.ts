import test from "node:test";
import assert from "node:assert/strict";
import { paginateList, sliceLatestWindow } from "../src/lib/pagination.ts";

test("paginateList and sliceLatestWindow slice collections cleanly", () => {
  const data = [1, 2, 3, 4, 5];
  assert.deepEqual(paginateList(data, 2, 2), {
    items: [3, 4],
    totalPages: 3,
    hasMore: true,
  });
  assert.deepEqual(sliceLatestWindow(data, 2), [4, 5]);
  assert.deepEqual(sliceLatestWindow(data, 0), []);
});
