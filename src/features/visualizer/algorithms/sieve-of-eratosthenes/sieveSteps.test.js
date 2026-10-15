import test from "node:test";
import assert from "node:assert/strict";
import { CODE, sieveSteps } from "./sieveSteps.js";
import { checkNarration } from "../stepChecks.js";

function primesThrough(n) {
  return sieveSteps(n).at(-1).primes;
}

test("finds the primes through 30", () => {
  assert.deepEqual(primesThrough(30), [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
});

test("handles bounds below the first prime", () => {
  assert.deepEqual(primesThrough(0), []);
  assert.deepEqual(primesThrough(1), []);
  assert.deepEqual(primesThrough(2), [2]);
});

test("handles a perfect-square limit and marks composites only", () => {
  const steps = sieveSteps(9);
  assert.deepEqual(steps.at(-1).primes, [2, 3, 5, 7]);
  assert.equal(steps.at(-1).isPrime[9], false);
  assert.equal(steps.at(-1).isPrime[7], true);
});

test("rejects non-integers and limits outside 0 to 100", () => {
  for (const n of [-1, 1.5, 101, Number.NaN]) {
    assert.throws(() => sieveSteps(n), RangeError);
  }
});

test("every step has valid code highlighting and narration", () => {
  checkNarration(sieveSteps(30), CODE);
});

test("each crossed-out multiple is recorded as composite", () => {
  const markingSteps = sieveSteps(20).filter((step) => step.line === 6);
  assert.ok(markingSteps.length > 0);
  for (const step of markingSteps) {
    assert.equal(step.isPrime[step.currentMultiple], false);
  }
});
