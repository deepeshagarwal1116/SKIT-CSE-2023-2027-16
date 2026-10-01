import test from "node:test";
import assert from "node:assert/strict";

import { binarySearchSteps, parseArrayInput } from "./binarySearchSteps.js";

test("finds a target and ends on the found step", () => {
  const steps = binarySearchSteps([1, 3, 5, 7, 9, 11, 13], 7);
  const last = steps.at(-1);
  assert.equal(last.found, 3);
  assert.equal(last.line, 4);
});

test("narrows the range until it is empty when the target is missing", () => {
  const steps = binarySearchSteps([1, 3, 5, 6], 2);
  const last = steps.at(-1);
  assert.equal(last.found, null);
  assert.equal(last.line, 8);
  assert.equal(last.lo, 1); // insertion point
});

test("every mid stays inside the current range", () => {
  for (const step of binarySearchSteps([2, 4, 6, 8, 10, 12, 14, 16], 15)) {
    if (step.mid !== null) assert.ok(step.mid >= step.lo && step.mid <= step.hi);
  }
});

test("parseArrayInput sorts and validates", () => {
  assert.deepEqual(parseArrayInput("5, 1 3"), [1, 3, 5]);
  assert.throws(() => parseArrayInput(""), /at least one/);
  assert.throws(() => parseArrayInput("1, x"), /numbers only/);
});

test("every step has a spoken sentence", () => {
  for (const step of binarySearchSteps([1, 3, 5, 7, 9], 4)) {
    assert.ok(step.narration && step.narration.length < 500, step.message);
  }
});

test("every step has Hinglish text (Roman) and speech (Devanagari)", () => {
  for (const step of [...binarySearchSteps([1, 3, 5, 7, 9], 4), ...binarySearchSteps([1, 3, 5, 7, 9], 7)]) {
    const { text, speech } = step.authored.hinglish;
    assert.match(text, /^[ -~]+$/, `Roman only: ${text}`);
    assert.match(speech, /[ऀ-ॿ]/, `Devanagari: ${speech}`);
  }
});
