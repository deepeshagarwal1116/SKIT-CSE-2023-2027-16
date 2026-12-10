import test from "node:test";
import assert from "node:assert/strict";

import { jumpSearchSteps, parseJumpArray } from "./jumpSearchSteps.js";

test("Jump Search finds the target in the identified block", () => {
  const steps = jumpSearchSteps([1, 3, 5, 7, 9, 11, 13, 15, 17], 13);
  const last = steps.at(-1);
  assert.equal(last.found, 6);
  assert.equal(last.result, 6);
});

test("Jump Search reports not found", () => {
  const steps = jumpSearchSteps([1, 3, 5, 7, 9], 10);
  const last = steps.at(-1);
  assert.equal(last.result, -1);
});

test("every indexed step stays inside the input array", () => {
  for (const step of jumpSearchSteps([1, 2, 4, 6, 8, 10, 12], 8)) {
    for (const index of [step.index, step.blockEnd, step.prev]) {
      if (index !== null) assert.ok(index >= 0 && index < 7);
    }
  }
});

test("parseJumpArray sorts and validates input", () => {
  assert.deepEqual(parseJumpArray("9, 1 5, 3"), [1, 3, 5, 9]);
  assert.throws(() => parseJumpArray(""), /at least one/);
  assert.throws(() => parseJumpArray("1, nope"), /numbers only/);
  assert.throws(() => parseJumpArray("1,2,3,4,5,6,7,8,9,10,11,12,13"), /12 numbers/);
});

test("every step has narration and Hinglish variants", () => {
  for (const step of jumpSearchSteps([1, 3, 5, 7, 9], 7)) {
    assert.ok(step.narration && step.narration.length < 500, step.message);
    assert.match(step.authored.hinglish.text, /^[ -~]+$/);
    assert.match(step.authored.hinglish.speech, /[ऀ-ॿ]/);
  }
});
