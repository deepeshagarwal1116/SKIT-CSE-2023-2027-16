import test from "node:test";
import assert from "node:assert/strict";

import { interpolationSearchSteps, parseInterpolationArray } from "./interpolationSearchSteps.js";

test("Interpolation Search estimates and finds the target", () => {
  const steps = interpolationSearchSteps([10, 20, 30, 40, 50, 60, 70, 80, 90, 100], 90);
  const last = steps.at(-1);
  assert.equal(last.found, 8);
  assert.equal(last.result, 8);
});

test("Interpolation Search reports a target outside the endpoint range", () => {
  const steps = interpolationSearchSteps([10, 20, 30, 40, 50], 60);
  const last = steps.at(-1);
  assert.equal(last.result, -1);
});

test("Interpolation Search handles equal endpoint values safely", () => {
  const steps = interpolationSearchSteps([5, 5, 5, 5], 5);
  const last = steps.at(-1);
  assert.equal(last.result, 0);
});

test("every estimated position stays inside the current range", () => {
  for (const step of interpolationSearchSteps([2, 4, 6, 8, 10, 12, 14, 16], 15)) {
    if (step.pos !== null) assert.ok(step.pos >= step.lo && step.pos <= step.hi);
  }
});

test("parseInterpolationArray sorts and validates input", () => {
  assert.deepEqual(parseInterpolationArray("50, 10 30, 20"), [10, 20, 30, 50]);
  assert.throws(() => parseInterpolationArray(""), /at least one/);
  assert.throws(() => parseInterpolationArray("1, nope"), /numbers only/);
  assert.throws(() => parseInterpolationArray("1,2,3,4,5,6,7,8,9,10,11,12,13"), /12 numbers/);
});

test("every step has narration and Hinglish variants", () => {
  for (const step of interpolationSearchSteps([10, 20, 30, 40, 50], 35)) {
    assert.ok(step.narration && step.narration.length < 500, step.message);
    assert.match(step.authored.hinglish.text, /^[ -~]+$/);
    assert.match(step.authored.hinglish.speech, /[ऀ-ॿ]/);
  }
});
