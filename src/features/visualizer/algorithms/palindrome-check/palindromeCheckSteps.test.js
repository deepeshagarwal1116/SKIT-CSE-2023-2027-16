import test from "node:test";
import assert from "node:assert/strict";

import { checkNarration } from "../stepChecks.js";
import { CODE, INITIAL_STATE, palindromeCheckSteps } from "./palindromeCheckSteps.js";

test("initial and generated states satisfy the visualizer render schema", () => {
  assert.deepEqual(INITIAL_STATE.matchedIndices, []);
  assert.equal(INITIAL_STATE.result, null);
  for (const input of ["", "x", "abba", "abca"]) {
    for (const step of palindromeCheckSteps(input)) {
      assert.ok(Array.isArray(step.matchedIndices));
      assert.ok(step.result === null || typeof step.result === "boolean");
      assert.equal(typeof step.left, "number");
      assert.equal(typeof step.right, "number");
    }
  }
});

test("reports true for empty, single-character, even and odd palindromes", () => {
  for (const input of ["", "x", "abba", "racecar"]) {
    const steps = palindromeCheckSteps(input);
    assert.equal(steps.at(-1).result, true, input);
    assert.equal(steps.at(-1).line, 8, input);
  }
});

test("reports false for mismatches at the beginning, middle and end", () => {
  for (const input of ["abca", "abxda", "abcd"]) {
    const steps = palindromeCheckSteps(input);
    assert.equal(steps.at(-1).result, false, input);
    assert.equal(steps.at(-1).comparison, "mismatch", input);
    assert.equal(steps.at(-1).line, 4, input);
  }
});

test("compares exact, case-sensitive characters without normalizing whitespace or punctuation", () => {
  assert.equal(palindromeCheckSteps("Aba").at(-1).result, false);
  assert.equal(palindromeCheckSteps("a b").at(-1).result, false);
  assert.equal(palindromeCheckSteps("a!a").at(-1).result, true);
});

test("compares Unicode code points instead of UTF-16 surrogate halves", () => {
  assert.equal(palindromeCheckSteps("🙂a🙂").at(-1).result, true);
  const compared = palindromeCheckSteps("🙂a🙃").find((step) => step.comparison === "mismatch");
  assert.deepEqual([compared.comparedLeft, compared.comparedRight], [0, 2]);
});

test("records matching comparisons and moves both pointers inward", () => {
  const steps = palindromeCheckSteps("abba");
  const matches = steps.filter((step) => step.line === 4 && step.comparison === "match");
  assert.deepEqual(matches.map(({ comparedLeft, comparedRight }) => [comparedLeft, comparedRight]), [[0, 3], [1, 2]]);
  const moves = steps.filter((step) => step.line === 6);
  assert.deepEqual(moves.map(({ left, right }) => [left, right]), [[1, 2], [2, 1]]);
});

test("rejects non-string input and every step has code and authored narration", () => {
  assert.throws(() => palindromeCheckSteps(null), /Enter text/);
  checkNarration(palindromeCheckSteps("noon"), CODE);
  checkNarration(palindromeCheckSteps("abc"), CODE);
});
