import test from "node:test";
import assert from "node:assert/strict";

import { lowerUpperBoundSteps, parseArrayInput } from "./lowerUpperBoundSteps.js";

test("lower bound finds the first value at least as large as the target", () => {
  const steps = lowerUpperBoundSteps([1, 3, 5, 5, 7, 9], 5, "lower");
  const last = steps.at(-1);
  assert.equal(last.found, 2);
  assert.equal(last.line, 7);
});

test("upper bound finds the first value strictly larger than the target", () => {
  const steps = lowerUpperBoundSteps([1, 3, 5, 5, 7, 9], 5, "upper");
  const last = steps.at(-1);
  assert.equal(last.found, 4);
  assert.equal(last.line, 7);
});

test("every mid stays inside the active half-open search window", () => {
  for (const step of lowerUpperBoundSteps([2, 4, 6, 8, 10, 12], 6, "lower")) {
    if (step.mid !== null) assert.ok(step.mid >= step.lo && step.mid < step.hi);
  }
});

test("parseArrayInput sorts and validates", () => {
  assert.deepEqual(parseArrayInput("5, 1 3"), [1, 3, 5]);
  assert.throws(() => parseArrayInput(""), /at least one/);
  assert.throws(() => parseArrayInput("1, x"), /numbers only/);
});

test("every step carries narration and Hinglish text", () => {
  for (const step of [...lowerUpperBoundSteps([1, 2, 5, 9], 4, "lower"), ...lowerUpperBoundSteps([1, 2, 5, 9], 4, "upper")]) {
    assert.ok(step.narration && step.narration.length < 500, step.message);
    const { text, speech } = step.authored.hinglish;
    assert.match(text, /^[ -~]+$/, `Roman only: ${text}`);
    assert.match(speech, /[ऀ-ॿ]/, `Devanagari: ${speech}`);
  }
});
