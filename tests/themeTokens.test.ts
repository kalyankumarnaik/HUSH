import test from "node:test";
import assert from "node:assert/strict";
import { HUSH_BLUE_THEME, isHexColor } from "../src/lib/themeTokens.ts";

test("HUSH_BLUE_THEME tokens are valid hex colors", () => {
  for (const val of Object.values(HUSH_BLUE_THEME)) {
    assert.equal(isHexColor(val), true);
  }
  assert.equal(isHexColor("blue"), false);
});
