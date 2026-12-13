import test from "node:test";
import assert from "node:assert/strict";
import {
  extractDomainName,
  isAllowedExternalUrl,
  sanitizeExternalHref,
} from "../src/lib/urlSafety.ts";

test("isAllowedExternalUrl accepts http/https and rejects javascript/data URLs", () => {
  assert.equal(isAllowedExternalUrl("https://www.hush.app/docs"), true);
  assert.equal(isAllowedExternalUrl("javascript:alert(1)"), false);
  assert.equal(isAllowedExternalUrl("not-a-url"), false);
});

test("extractDomainName and sanitizeExternalHref parse clean domains", () => {
  assert.equal(extractDomainName("https://www.github.com/kalyankumarnaik/HUSH"), "github.com");
  assert.equal(sanitizeExternalHref("  https://hush.app  "), "https://hush.app");
  assert.equal(sanitizeExternalHref("data:text/html,hi"), null);
});
