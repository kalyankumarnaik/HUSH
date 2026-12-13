import test from "node:test";
import assert from "node:assert/strict";
import {
  highlightQuerySegments,
  rankSearchCandidates,
  scoreTextMatch,
} from "../src/lib/search.ts";

test("scoreTextMatch prioritizes exact, prefix, then substring matches", () => {
  assert.equal(scoreTextMatch("Hush Room", "hush room"), 100);
  assert.equal(scoreTextMatch("Hush Room", "hush"), 80);
  assert.ok(scoreTextMatch("Weekend Hush Room", "hush") > 0);
  assert.equal(scoreTextMatch("Weekend Trip", "digest"), 0);
});

test("rankSearchCandidates orders matches by relevance", () => {
  const items = [
    { name: "Team Sync Hush" },
    { name: "Hush" },
    { name: "Unrelated" },
    { name: "Hush Digest" },
  ];
  const ranked = rankSearchCandidates(items, "hush", (i) => i.name);
  assert.deepEqual(
    ranked.map((i) => i.name),
    ["Hush", "Hush Digest", "Team Sync Hush"]
  );
});

test("highlightQuerySegments splits text cleanly without losing case", () => {
  assert.deepEqual(highlightQuerySegments("Hello Hush team", "hush"), [
    { text: "Hello ", match: false },
    { text: "Hush", match: true },
    { text: " team", match: false },
  ]);
  assert.deepEqual(highlightQuerySegments("", "hush"), []);
});
