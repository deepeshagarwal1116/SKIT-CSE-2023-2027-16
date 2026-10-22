import test from "node:test";
import assert from "node:assert/strict";

import { CODE, countingSortSteps } from "./countingSortSteps.js";
import { checkNarration } from "../stepChecks.js";

test("counts keys, builds cumulative positions, and sorts with stable output placement", () => {
  const steps = countingSortSteps([4, -2, 2, 8, 3, 3, -2, 0]);
  const counted = steps.find((step) => step.event === "counted");
  const ready = steps.find((step) => step.event === "positions-ready");
  const last = steps.at(-1);

  assert.deepEqual(counted.keys, [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(counted.frequencies, [2, 0, 1, 0, 1, 2, 1, 0, 0, 0, 1]);
  assert.deepEqual(ready.positions, [2, 2, 3, 3, 4, 6, 7, 7, 7, 7, 8]);
  assert.deepEqual(last.array, [-2, -2, 0, 2, 3, 3, 4, 8]);
  assert.deepEqual(last.output, last.array);
});

test("scans the input range and initializes the count table before counting", () => {
  const steps = countingSortSteps([4, -2, 8, 3]);
  const scans = steps.filter((step) => step.event === "range-scan");
  const initialized = steps.find((step) => step.event === "table-allocated");

  assert.deepEqual(scans.map((step) => [step.min, step.max]), [[4, 4], [-2, 4], [-2, 8]]);
  assert.deepEqual(initialized.frequencies, Array(11).fill(0));
});

test("uses O(n + k) writes and records every frequency, prefix, placement, and copy step", () => {
  const steps = countingSortSteps([2, 1, 2]);
  const last = steps.at(-1);
  const rangeUpdates = steps.filter((step) => ["range-min", "range-max"].includes(step.event)).length;

  assert.equal(steps.filter((step) => step.event === "frequency").length, 3);
  assert.equal(steps.filter((step) => step.event === "prefix").length, 1);
  assert.equal(steps.filter((step) => step.event === "place").length, 3);
  assert.equal(steps.filter((step) => step.event === "copy-back").length, 3);
  assert.equal(last.writes, 2 * last.range + 4 * last.array.length + rangeUpdates);
});

test("code panel contains concise C++ without comments or explanatory prose", () => {
  const code = Object.values(CODE).join("\n");

  assert.ok(code.includes("vector<int> count(k, 0);"));
  assert.ok(code.includes("output[--count[key]] = a[i];"));
  assert.ok(code.includes("minValue = min(minValue, a[i]);"));
  assert.ok(!code.includes("//"));
  assert.ok(!/update minValue|is already|stable ascending/i.test(code));
});

test("right-to-left placement preserves the source order of equal values", () => {
  const placements = countingSortSteps([2, 1, 2, 2]).filter((step) => step.event === "place");
  const equalValuePlacements = placements
    .filter((step) => step.array[step.sourceIndex] === 2)
    .sort((left, right) => left.outputIndex - right.outputIndex);

  assert.deepEqual(equalValuePlacements.map((step) => step.sourceIndex), [0, 2, 3]);
});

test("handles one key, negative and duplicate keys, and empty input", () => {
  assert.deepEqual(countingSortSteps([5, 5, 5]).at(-1).array, [5, 5, 5]);
  assert.deepEqual(countingSortSteps([-3, -9, 0, -3, 9]).at(-1).array, [-9, -3, -3, 0, 9]);
  assert.deepEqual(countingSortSteps([7]).at(-1).array, [7]);
  assert.deepEqual(countingSortSteps([]).at(-1).array, []);
});

test("does not mutate the input and handles varied integer ranges", () => {
  const input = [9, -4, 2, 0, -4, 7];
  const original = input.slice();

  assert.deepEqual(countingSortSteps(input).at(-1).array, input.toSorted((a, b) => a - b));
  assert.deepEqual(input, original);

  for (let length = 1; length <= 10; length++) {
    const sample = Array.from({ length }, (_, index) => ((index * 13 + length * 5) % 19) - 9);
    assert.deepEqual(countingSortSteps(sample).at(-1).array, sample.toSorted((a, b) => a - b));
  }
});

test("every step has a code line and English and Hinglish narration", () => {
  checkNarration(countingSortSteps([4, -2, 2, 3, 3]), CODE);
});
