import test from "node:test";
import assert from "node:assert/strict";
import { parseSlashCommand, suggestSlashCommands } from "../src/lib/commandParser.ts";

test("parseSlashCommand extracts recognized /poll, /split, and /task commands", () => {
  assert.deepEqual(parseSlashCommand("  /poll Friday lunch? "), {
    command: "poll",
    args: "Friday lunch?",
  });
  assert.deepEqual(parseSlashCommand("/TASK"), { command: "task", args: "" });
  assert.equal(parseSlashCommand("/unknown test"), null);
  assert.equal(parseSlashCommand("hello world"), null);
});

test("suggestSlashCommands filters matching commands", () => {
  assert.deepEqual(suggestSlashCommands("/"), ["poll", "split", "task"]);
  assert.deepEqual(suggestSlashCommands("/sp"), ["split"]);
});
