import test from "node:test";
import assert from "node:assert/strict";
import { formatThreadAsMarkdown } from "../src/lib/exportThread.ts";

test("formatThreadAsMarkdown exports header, messages, and silent annotations", () => {
  const md = formatThreadAsMarkdown("Sprint Sync", [
    {
      authorName: "Elena",
      content: "Decision: Ship v1",
      createdAt: "10:00 AM",
      silent: true,
    },
  ]);
  assert.match(md, /^# Sprint Sync/);
  assert.match(md, /\*\*Elena\*\* \(10:00 AM\) _\(silent\)_: Decision: Ship v1/);
  assert.match(formatThreadAsMarkdown("", []), /No messages exported/);
});
