import test from "node:test";
import assert from "node:assert/strict";

import { CODE, nQueensSteps } from "./nQueensSteps.js";
import { checkNarration } from "../stepChecks.js";

test("N-Queens finds a non-attacking arrangement for four queens", () => {
  const result = nQueensSteps(4);
  assert.equal(result.solved, true);
  assert.equal(result.queens.length, 4);
  for (let row = 0; row < 4; row += 1) {
    for (let previous = 0; previous < row; previous += 1) {
      assert.notEqual(result.queens[row], result.queens[previous]);
      assert.notEqual(Math.abs(result.queens[row] - result.queens[previous]), row - previous);
    }
  }
});

test("N-Queens reports boards with no solution", () => {
  assert.equal(nQueensSteps(2).solved, false);
  assert.equal(nQueensSteps(3).solved, false);
});

test("N-Queens validates board size", () => {
  assert.throws(() => nQueensSteps(0), RangeError);
  assert.throws(() => nQueensSteps(9), RangeError);
});

test("every N-Queens step has valid code and narration", () => {
  checkNarration(nQueensSteps(4).steps, CODE);
});
