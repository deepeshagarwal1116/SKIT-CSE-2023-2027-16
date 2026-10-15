import test from "node:test";
import assert from "node:assert/strict";

import { CODE, selectionSortSteps } from "./selectionSortSteps.js";
import { checkNarration } from "../stepChecks.js";

test("sorts the input and ends with every value in place", () => {
  const steps = selectionSortSteps([5, 1, 4, 2, 8, 3]);
  const last = steps.at(-1);
  assert.deepEqual(last.array, [1, 2, 3, 4, 5, 8]);
  assert.equal(last.sortedThrough, 5);
});

test("scans each unsorted suffix and counts comparisons", () => {
  const last = selectionSortSteps([3, 2, 1]).at(-1);
  assert.equal(last.comparisons, 3);
  assert.equal(last.swaps, 1);
});

test("does not swap values already in their selected position", () => {
  const steps = selectionSortSteps([1, 2, 3, 4]);
  assert.equal(steps.at(-1).swaps, 0);
  assert.equal(steps.filter((step) => step.message.startsWith("minIndex ==")).length, 3);
});

test("handles duplicate values and short inputs", () => {
  assert.deepEqual(selectionSortSteps([2, 1, 2, 1]).at(-1).array, [1, 1, 2, 2]);
  assert.deepEqual(selectionSortSteps([]).at(-1).array, []);
  assert.deepEqual(selectionSortSteps([7]).at(-1).array, [7]);
});

test("every step has a code line and narration in English and Hinglish", () => {
  checkNarration(selectionSortSteps([4, 3, 2, 1]), CODE);
});
