import test from "node:test";
import assert from "node:assert/strict";
import {
  formatShortcutLabel,
  HUSH_SHORTCUTS,
  isEditableElementTag,
} from "../src/lib/shortcuts.ts";

test("HUSH_SHORTCUTS defines unique ids", () => {
  const ids = new Set(HUSH_SHORTCUTS.map((s) => s.id));
  assert.equal(ids.size, HUSH_SHORTCUTS.length);
  assert.ok(ids.has("send-silent"));
});

test("formatShortcutLabel formats Windows/Linux and macOS badges", () => {
  const shortcut = { key: "K", mod: true, shift: true };
  assert.equal(formatShortcutLabel(shortcut, false), "Ctrl+Shift+K");
  assert.equal(formatShortcutLabel(shortcut, true), "⌘ShiftK");
  assert.equal(formatShortcutLabel({ key: "Escape" }, false), "Escape");
});

test("isEditableElementTag detects text inputs and contentEditable nodes", () => {
  assert.equal(isEditableElementTag("input"), true);
  assert.equal(isEditableElementTag("TEXTAREA"), true);
  assert.equal(isEditableElementTag("div", true), true);
  assert.equal(isEditableElementTag("button", false), false);
});
