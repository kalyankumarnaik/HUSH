import test from "node:test";
import assert from "node:assert/strict";
import {
  countUnreadMessages,
  getReadDotTone,
  hasOnlySilentUnread,
} from "../src/lib/readState.ts";

test("getReadDotTone maps read to green and unread to red", () => {
  assert.equal(getReadDotTone(true), "green");
  assert.equal(getReadDotTone(false), "red");
});

test("countUnreadMessages and hasOnlySilentUnread inspect unread batches", () => {
  assert.equal(countUnreadMessages([{ unread: true }, { unread: false }]), 1);
  assert.equal(hasOnlySilentUnread([{ unread: true, silent: true }]), true);
  assert.equal(
    hasOnlySilentUnread([{ unread: true, silent: true }, { unread: true, silent: false }]),
    false
  );
});
