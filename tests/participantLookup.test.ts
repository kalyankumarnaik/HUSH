import test from "node:test";
import assert from "node:assert/strict";
import {
  getOtherParticipantIds,
  resolveParticipantNames,
} from "../src/lib/participantLookup.ts";

test("getOtherParticipantIds and resolveParticipantNames resolve group members", () => {
  const peers = getOtherParticipantIds(["me", "u1", "u2"], "me");
  assert.deepEqual(peers, ["u1", "u2"]);
  assert.deepEqual(
    resolveParticipantNames(peers, {
      u1: { name: "Elena" },
      u2: { name: "Marcus" },
    }),
    ["Elena", "Marcus"]
  );
});
