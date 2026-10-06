import test from "node:test";
import assert from "node:assert/strict";

import { CODE, bubbleSortSteps } from "./bubbleSortSteps.js";
import { checkNarration } from "../stepChecks.js";

test("sorts the input and ends with everything in place", () => {
  const steps = bubbleSortSteps([5, 1, 4, 2, 8, 3]);
  const last = steps.at(-1);
  assert.deepEqual(last.array, [1, 2, 3, 4, 5, 8]);
  assert.equal(last.sortedFrom, 0);
});

test("counts comparisons and swaps", () => {
  const last = bubbleSortSteps([3, 2, 1]).at(-1);
  assert.equal(last.swaps, 3);
  assert.equal(last.comparisons, 3);
});

test("stops early when a pass makes no swaps", () => {
  const steps = bubbleSortSteps([1, 2, 3, 4]);
  assert.equal(steps.at(-1).line, 8); // break
  assert.equal(steps.filter((s) => s.compare && s.line === 4).length / 2, 3); // one pass of 3 comparisons
});

test("every step has a code line and narration in English and Hinglish", () => {
  checkNarration(bubbleSortSteps([4, 3, 2, 1]), CODE);
});
