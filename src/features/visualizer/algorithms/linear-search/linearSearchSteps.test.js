import test from "node:test";
import assert from "node:assert/strict";

import { linearSearchSteps, parseLinearArray } from "./linearSearchSteps.js";

test("Linear Search finds the first matching index", () => {
  const steps = linearSearchSteps([6, 10, 8, 8], 8);
  const last = steps.at(-1);
  assert.equal(last.found, 2);
  assert.equal(last.result, 2);
  assert.equal(last.comparisons, 3);
});

test("Linear Search reports not found and checks every element", () => {
  const steps = linearSearchSteps([4, 2, 9], 7);
  const last = steps.at(-1);
  assert.equal(last.result, -1);
  assert.equal(last.comparisons, 3);
  assert.equal(last.checkedIndices.length, 3);
});

test("every comparison index exists in the input array", () => {
  for (const step of linearSearchSteps([5, 1, 9, 3], 9)) {
    if (step.index !== null) {
      assert.ok(step.index >= 0 && step.index < 4);
    }
  }
});

test("parseLinearArray preserves order and validates input", () => {
  assert.deepEqual(parseLinearArray("6, 10 2, 8"), [6, 10, 2, 8]);
  assert.throws(() => parseLinearArray(""), /at least one/);
  assert.throws(() => parseLinearArray("1, nope"), /numbers only/);
  assert.throws(() => parseLinearArray("1,2,3,4,5,6,7,8,9,10,11,12,13"), /12 numbers/);
});

test("every step has narration and Hinglish variants", () => {
  for (const step of linearSearchSteps([3, 7, 11], 7)) {
    assert.ok(step.narration && step.narration.length < 500, step.message);
    assert.match(step.authored.hinglish.text, /^[ -~]+$/);
    assert.match(step.authored.hinglish.speech, /[ऀ-ॿ]/);
  }
});
