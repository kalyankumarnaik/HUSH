import test from "node:test";
import assert from "node:assert/strict";
import { safeJsonParse, safeJsonStringify } from "../src/lib/safeJson.ts";

test("safeJsonParse and safeJsonStringify handle malformed and circular payloads safely", () => {
  assert.deepEqual(safeJsonParse('{"ok":true}', { ok: false }), { ok: true });
  assert.deepEqual(safeJsonParse("{bad json", { ok: false }), { ok: false });

  const circular: Record<string, unknown> = {};
  circular.self = circular;
  assert.equal(safeJsonStringify(circular, "[]"), "[]");
});
