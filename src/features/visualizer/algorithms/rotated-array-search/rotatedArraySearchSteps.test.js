import test from "node:test";
import assert from "node:assert/strict";

import { parseArrayInput, rotatedArraySearchSteps } from "./rotatedArraySearchSteps.js";

test("finds a target in a rotated array", () => {
  const steps = rotatedArraySearchSteps([4, 5, 6, 7, 0, 1, 2], 0);
  const last = steps.at(-1);
  assert.equal(last.found, 4);
  assert.equal(last.line, 4);
});

test("returns not found after exhausting the range", () => {
  const steps = rotatedArraySearchSteps([4, 5, 6, 7, 0, 1, 2], 3);
  const last = steps.at(-1);
  assert.equal(last.line, 13);
  assert.equal(last.found, null);
});

test("every mid stays inside the active search window", () => {
  for (const step of rotatedArraySearchSteps([3, 1], 1)) {
    if (step.mid !== null) assert.ok(step.mid >= step.lo && step.mid <= step.hi);
  }
});

test("parseArrayInput validates numeric input without sorting", () => {
  assert.deepEqual(parseArrayInput("5, 1 3"), [5, 1, 3]);
  assert.throws(() => parseArrayInput(""), /at least one/);
  assert.throws(() => parseArrayInput("1, x"), /numbers only/);
});

test("every step has narration and Hinglish output", () => {
  for (const step of rotatedArraySearchSteps([4, 5, 6, 7, 0, 1, 2], 1)) {
    assert.ok(step.narration && step.narration.length < 500, step.message);
    const { text, speech } = step.authored.hinglish;
    assert.match(text, /^[ -~]+$/, `Roman only: ${text}`);
    assert.match(speech, /[ऀ-ॿ]/, `Devanagari: ${speech}`);
  }
});
