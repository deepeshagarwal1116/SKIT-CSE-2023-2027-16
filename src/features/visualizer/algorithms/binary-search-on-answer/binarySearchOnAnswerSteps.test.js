import test from "node:test";
import assert from "node:assert/strict";

import {
  binarySearchOnAnswerSteps,
  parsePilesInput,
  requiredHours,
} from "./binarySearchOnAnswerSteps.js";

test("finds the minimum feasible eating speed", () => {
  const steps = binarySearchOnAnswerSteps([3, 6, 7, 11], 8);
  const last = steps.at(-1);
  assert.equal(last.answer, 4);
  assert.equal(last.requiredHours, 8);
});

test("can finish at a candidate by checking each pile with ceiling division", () => {
  assert.equal(requiredHours([3, 6, 7, 11], 4), 8);
  assert.equal(requiredHours([3, 6, 7, 11], 5), 8);
});

test("every tested mid is within the current answer range", () => {
  for (const step of binarySearchOnAnswerSteps([30, 11, 23, 4, 20], 5)) {
    if (step.mid !== null) assert.ok(step.mid >= step.lo && step.mid <= step.hi);
  }
});

test("parsePilesInput validates pile sizes", () => {
  assert.deepEqual(parsePilesInput("3, 6 7"), [3, 6, 7]);
  assert.throws(() => parsePilesInput(""), /at least one pile/);
  assert.throws(() => parsePilesInput("3, zero"), /positive whole numbers/);
  assert.throws(() => parsePilesInput("1001"), /at most 1000/);
});

test("every step has spoken narration and Hinglish text", () => {
  for (const step of binarySearchOnAnswerSteps([3, 6, 7, 11], 8)) {
    assert.ok(step.narration && step.narration.length < 500);
    assert.match(step.authored.hinglish.text, /^[ -~]+$/);
    assert.match(step.authored.hinglish.speech, /[ऀ-ॿ]/);
  }
});
