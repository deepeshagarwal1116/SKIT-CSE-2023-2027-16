import test from "node:test";
import assert from "node:assert/strict";

import { exponentialSearchSteps, parseExponentialArray } from "./exponentialSearchSteps.js";

test("Exponential Search finds a target after range expansion", () => {
  const steps = exponentialSearchSteps([1, 3, 5, 7, 9, 11, 13, 15, 17], 13);
  const last = steps.at(-1);
  assert.equal(last.found, 6);
  assert.equal(last.result, 6);
});

test("Exponential Search finds the first element", () => {
  const steps = exponentialSearchSteps([1, 3, 5, 7], 1);
  assert.equal(steps.at(-1).result, 0);
});

test("Exponential Search reports not found", () => {
  const steps = exponentialSearchSteps([1, 3, 5, 7, 9], 10);
  assert.equal(steps.at(-1).result, -1);
});

test("Exponential Search handles an empty array", () => {
  const steps = exponentialSearchSteps([], 5);
  assert.equal(steps.at(-1).result, -1);
});

test("every binary middle stays inside the bounded range", () => {
  for (const step of exponentialSearchSteps([2, 4, 6, 8, 10, 12, 14, 16], 15)) {
    if (step.line === 10 && step.mid !== null && step.lo !== null && step.hi !== null) {
      assert.ok(step.mid >= 0 && step.mid < 8);
      assert.ok(step.mid >= step.lo && step.mid <= step.hi);
    }
  }
});

test("parseExponentialArray sorts and validates input", () => {
  assert.deepEqual(parseExponentialArray("9, 1 5, 3"), [1, 3, 5, 9]);
  assert.throws(() => parseExponentialArray(""), /at least one/);
  assert.throws(() => parseExponentialArray("1, nope"), /numbers only/);
  assert.throws(() => parseExponentialArray("1,2,3,4,5,6,7,8,9,10,11,12,13"), /12 numbers/);
});

test("every step has narration and Hinglish variants", () => {
  for (const step of exponentialSearchSteps([1, 3, 5, 7, 9], 7)) {
    assert.ok(step.narration && step.narration.length < 500, step.message);
    assert.match(step.authored.hinglish.text, /^[ -~]+$/);
    assert.match(step.authored.hinglish.speech, /[ऀ-ॿ]/);
  }
});
