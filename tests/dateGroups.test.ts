import test from "node:test";
import assert from "node:assert/strict";
import { getDateDividerLabel, groupByDateKey } from "../src/lib/dateGroups.ts";

test("getDateDividerLabel detects Today, Yesterday, and invalid timestamps", () => {
  const now = new Date(2026, 11, 13, 15, 0, 0).getTime();
  const todayIso = new Date(2026, 11, 13, 9, 0, 0).toISOString();
  const yesterdayIso = new Date(2026, 11, 12, 18, 0, 0).toISOString();

  assert.equal(getDateDividerLabel(todayIso, now), "Today");
  assert.equal(getDateDividerLabel(yesterdayIso, now), "Yesterday");
  assert.equal(getDateDividerLabel("bad", now), "Unknown date");
});

test("groupByDateKey preserves chronological day buckets", () => {
  const now = new Date(2026, 11, 13, 15, 0, 0).getTime();
  const items = [
    { id: "1", at: new Date(2026, 11, 12, 10, 0, 0).toISOString() },
    { id: "2", at: new Date(2026, 11, 13, 11, 0, 0).toISOString() },
    { id: "3", at: new Date(2026, 11, 13, 12, 0, 0).toISOString() },
  ];
  const groups = groupByDateKey(items, (i) => i.at, now);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].label, "Yesterday");
  assert.equal(groups[1].items.length, 2);
});
