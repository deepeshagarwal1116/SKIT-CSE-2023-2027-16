import test from "node:test";
import assert from "node:assert/strict";

import { CODE, combinationSumSteps } from "./combinationSumSteps.js";
import { checkNarration } from "../stepChecks.js";

test("combination sum finds unique reusable-candidate combinations", () => {
  const result = combinationSumSteps([2, 3, 6, 7], 7);
  assert.deepEqual(result.outputs, [[2, 2, 3], [7]]);
});

test("combination sum returns no results when the target cannot be made", () => {
  assert.deepEqual(combinationSumSteps([4, 6], 5).outputs, []);
});

test("combination sum validates candidates and target", () => {
  assert.throws(() => combinationSumSteps([], 4), RangeError);
  assert.throws(() => combinationSumSteps([2, 2], 4), /distinct/);
  assert.throws(() => combinationSumSteps([0], 4), RangeError);
  assert.throws(() => combinationSumSteps([1], 13), RangeError);
});

test("every combination-sum step has valid code and narration", () => {
  checkNarration(combinationSumSteps([2, 3], 5).steps, CODE);
});
