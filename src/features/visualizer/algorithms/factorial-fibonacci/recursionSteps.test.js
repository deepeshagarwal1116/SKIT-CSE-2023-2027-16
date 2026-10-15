import test from "node:test";
import assert from "node:assert/strict";

import { CODE, recursionSteps } from "./recursionSteps.js";
import { checkNarration } from "../stepChecks.js";

test("factorial call tree returns the expected value", () => {
  const result = recursionSteps("factorial", 5);
  assert.equal(result.result, 120);
  assert.equal(result.calls, 5);
  assert.equal(result.nodes[0].left, 1);
});

test("Fibonacci call tree returns the expected value and has two recursive branches", () => {
  const result = recursionSteps("fibonacci", 5);
  assert.equal(result.result, 5);
  assert.equal(result.nodes[0].left, 1);
  assert.equal(result.nodes[result.nodes[0].right].value, "fib(3)");
});

test("every recursion step has code and English and Hinglish narration", () => {
  for (const mode of ["factorial", "fibonacci"]) {
    const { steps } = recursionSteps(mode, 4);
    checkNarration(steps, CODE[mode]);
  }
});
