import test from "node:test";
import assert from "node:assert/strict";

import { CODE, fibonacciSteps, naiveCalls } from "./fibonacciSteps.js";
import { checkNarration } from "../stepChecks.js";

test("fills the table with Fibonacci numbers", () => {
  const last = fibonacciSteps(10).at(-1);
  assert.deepEqual(last.dp, [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55]);
});

test("each fill step reads the two previous cells", () => {
  const fills = fibonacciSteps(6).filter((s) => s.line === 3);
  assert.equal(fills.length, 5);
  for (const s of fills) assert.deepEqual(s.sources, [s.i - 1, s.i - 2]);
});

test("naive recursion call counts", () => {
  assert.equal(naiveCalls(2), 3);
  assert.equal(naiveCalls(5), 15);
  assert.equal(naiveCalls(10), 177);
});

test("every step has a code line and narration in English and Hinglish", () => {
  checkNarration(fibonacciSteps(5), CODE);
});
