import test from "node:test";
import assert from "node:assert/strict";

import { CODE, radixSortSteps } from "./radixSortSteps.js";

test("sorts values with stable decimal digit passes", () => {
  const steps = radixSortSteps([170, 45, 75, 90, 802, 24, 2, 66]);
  const done = steps.at(-1);

  assert.deepEqual(done.array, [2, 24, 45, 66, 75, 90, 170, 802]);
  assert.equal(done.passCount, 3);
  assert.deepEqual([...new Set(steps.filter((step) => step.event === "pass-done").map((step) => step.exponent))], [1, 10, 100]);
});

test("counts digits and uses cumulative positions for stable placement", () => {
  const steps = radixSortSteps([21, 11, 22, 12]);
  const firstPassPlacements = steps.filter((step) => step.event === "place" && step.exponent === 1);

  assert.deepEqual(firstPassPlacements.map((step) => step.value), [12, 22, 11, 21]);
  assert.deepEqual(steps.find((step) => step.event === "frequencies-ready" && step.exponent === 1).frequencies.slice(0, 3), [0, 2, 2]);
  assert.deepEqual(steps.find((step) => step.event === "positions-ready" && step.exponent === 1).positions.slice(0, 3), [0, 2, 4]);
});

test("handles zero, repeated values, one value, and empty input", () => {
  assert.deepEqual(radixSortSteps([0, 0, 0]).at(-1).array, [0, 0, 0]);
  assert.equal(radixSortSteps([0, 0, 0]).at(-1).passCount, 0);
  assert.deepEqual(radixSortSteps([71]).at(-1).array, [71]);
  assert.deepEqual(radixSortSteps([]).at(-1).array, []);
});

test("rejects negative and non-integer input", () => {
  assert.throws(() => radixSortSteps([-1, 2]), /non-negative integers/);
  assert.throws(() => radixSortSteps([1, 2.5]), /non-negative integers/);
});

test("every step maps to a code line and has English and Hinglish narration", () => {
  const lines = new Set(Object.keys(CODE).map(Number));

  for (const step of radixSortSteps([8, 10, 2])) {
    assert.ok(lines.has(step.line), `invalid code line ${step.line}`);
    assert.equal(typeof step.message, "string");
    assert.ok(step.narration);
    assert.ok(step.authored.hinglish.text);
    assert.ok(step.authored.hinglish.speech);
  }
});

test("code panel shows the stable LSD counting pass without comments", () => {
  const code = Object.values(CODE).join("\n");

  assert.ok(code.includes("for (long long exp = 1; maxValue / exp > 0; exp *= 10)"));
  assert.ok(code.includes("output[--count[digit]] = a[i];"));
  assert.ok(!code.includes("//"));
});
