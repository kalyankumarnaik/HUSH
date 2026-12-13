import test from "node:test";
import assert from "node:assert/strict";
import { normalizeWaveformBars, resampleWaveform } from "../src/lib/audioWaveform.ts";

test("normalizeWaveformBars clamps values to [0.12, 1]", () => {
  const bars = normalizeWaveformBars([0, 5, 10]);
  assert.deepEqual(bars, [0.12, 0.5, 1]);
  assert.deepEqual(normalizeWaveformBars([]), []);
});

test("resampleWaveform produces exact target bar count", () => {
  const resampled = resampleWaveform([0.2, 0.4, 0.8, 1.0], 2);
  assert.deepEqual(resampled, [0.3, 0.9]);
  assert.equal(resampleWaveform([], 12).length, 12);
});
