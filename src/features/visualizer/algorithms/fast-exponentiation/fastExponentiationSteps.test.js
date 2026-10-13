import test from "node:test";
import assert from "node:assert/strict";
import { CODE, fastExponentiationSteps } from "./fastExponentiationSteps.js";
import { checkNarration } from "../stepChecks.js";

function resultOf(base, exponent) {
  return fastExponentiationSteps(base, exponent).at(-1).result;
}

test("computes a positive power by squaring", () => {
  assert.equal(resultOf(2, 10), 1024);
  assert.equal(resultOf(3, 5), 243);
});

test("handles zero exponent and zero base", () => {
  assert.equal(resultOf(7, 0), 1);
  assert.equal(resultOf(0, 0), 1);
  assert.equal(resultOf(0, 5), 0);
});

test("supports negative bases and negative exponents", () => {
  assert.equal(resultOf(-2, 3), -8);
  assert.equal(resultOf(-2, 4), 16);
  assert.equal(resultOf(2, -3), 0.125);
});

test("rejects a zero base with negative exponent", () => {
  assert.throws(() => fastExponentiationSteps(0, -1), /Zero cannot have a negative exponent/);
});

test("rejects non-integer inputs and values outside the visualizer bounds", () => {
  for (const [base, exponent] of [[1.5, 2], [101, 2], [2, 1.5], [2, -101]]) {
    assert.throws(() => fastExponentiationSteps(base, exponent), RangeError);
  }
});

test("every step has valid code highlighting and narration", () => {
  checkNarration(fastExponentiationSteps(2, 10), CODE);
  checkNarration(fastExponentiationSteps(2, -3), CODE);
});

test("every generated exponent reduction halves the remaining exponent", () => {
  const reductions = fastExponentiationSteps(3, 13).filter((step) => step.line === 6);
  assert.deepEqual(reductions.map((step) => step.exponent), [6, 3, 1, 0]);
});
