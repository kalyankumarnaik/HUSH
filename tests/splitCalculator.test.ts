import test from "node:test";
import assert from "node:assert/strict";
import {
  computeRemainingSplitBalance,
  countUnsettledParticipants,
} from "../src/lib/splitCalculator.ts";

test("computeRemainingSplitBalance sums only unsettled shares cleanly", () => {
  const shares = [
    { participantId: "u1", amount: 24.5, settled: true },
    { participantId: "u2", amount: 24.5, settled: false },
    { participantId: "u3", amount: 15.25, settled: false },
  ];
  assert.equal(computeRemainingSplitBalance(shares), 39.75);
  assert.equal(countUnsettledParticipants(shares), 2);
});
