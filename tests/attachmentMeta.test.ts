import test from "node:test";
import assert from "node:assert/strict";
import {
  getFileExtensionBadge,
  inferAttachmentCategory,
} from "../src/lib/attachmentMeta.ts";

test("inferAttachmentCategory classifies images, voice audio, and documents", () => {
  assert.equal(inferAttachmentCategory("image/png"), "image");
  assert.equal(inferAttachmentCategory("voice-note.webm"), "audio");
  assert.equal(inferAttachmentCategory("spec.pdf"), "document");
});

test("getFileExtensionBadge extracts uppercase extensions", () => {
  assert.equal(getFileExtensionBadge("roadmap.pdf"), "PDF");
  assert.equal(getFileExtensionBadge("README"), "FILE");
});
