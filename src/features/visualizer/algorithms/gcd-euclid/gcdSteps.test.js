import test from "node:test";
import assert from "node:assert/strict";
import { CODE, gcdSteps } from "./gcdSteps.js";
import { checkNarration } from "../stepChecks.js";

function resultOf(a, b) {
  return gcdSteps(a, b).at(-1).result;
}

test("computes GCD of 48 and 18", () => {
  assert.equal(resultOf(48, 18), 6);
});

test("computes GCD of coprime numbers", () => {
  assert.equal(resultOf(17, 5), 1);
});

test("handles equal numbers", () => {
  assert.equal(resultOf(7, 7), 7);
});

test("handles zero inputs", () => {
  assert.equal(resultOf(0, 5), 5);
  assert.equal(resultOf(5, 0), 5);
  assert.equal(resultOf(0, 0), 0);
});

test("returns a non-negative GCD for negative inputs", () => {
  assert.equal(resultOf(-48, 18), 6);
  assert.equal(resultOf(48, -18), 6);
  assert.equal(resultOf(-48, -18), 6);
});

test("handles large safe integers", () => {
  assert.equal(resultOf(Number.MAX_SAFE_INTEGER, 1), 1);
});

test("rejects non-integer and unsafe inputs", () => {
  assert.throws(() => gcdSteps(2.5, 1), TypeError);
  assert.throws(() => gcdSteps(Number.MAX_SAFE_INTEGER + 1, 1), TypeError);
});

test("every step has English and Hinglish narration", () => {
  checkNarration(gcdSteps(48, 18), CODE);
});

test("reaches a zero second operand before returning", () => {
  const steps = gcdSteps(48, 18);
  const finalStep = steps.at(-1);

  assert.equal(finalStep.b, 0);
  assert.equal(finalStep.result, 6);
});