import test from "node:test";
import assert from "node:assert/strict";
import { classifyNetworkRtt, formatBitrateKbps } from "../src/lib/callQuality.ts";

test("classifyNetworkRtt and formatBitrateKbps score call telemetry", () => {
  assert.equal(classifyNetworkRtt(42), "excellent");
  assert.equal(classifyNetworkRtt(140), "good");
  assert.equal(classifyNetworkRtt(400), "poor");
  assert.equal(formatBitrateKbps(64), "64 kbps");
  assert.equal(formatBitrateKbps(1500), "1.5 Mbps");
});
