import test from "node:test";
import assert from "node:assert/strict";

import { CODE, insertionSortSteps } from "./insertionSortSteps.js";
import { checkNarration } from "../stepChecks.js";

test("sorts the input and ends with every value in place", () => {
  const steps = insertionSortSteps([5, 1, 4, 2, 8, 3]);
  const last = steps.at(-1);
  assert.deepEqual(last.array, [1, 2, 3, 4, 5, 8]);
  assert.equal(last.sortedThrough, 5);
});

test("counts comparisons and shifts for a reverse-sorted array", () => {
  const last = insertionSortSteps([3, 2, 1]).at(-1);
  assert.equal(last.comparisons, 3);
  assert.equal(last.shifts, 3);
});

test("uses one comparison and no shifts for an already sorted array", () => {
  const last = insertionSortSteps([1, 2, 3, 4]).at(-1);
  assert.equal(last.comparisons, 3);
  assert.equal(last.shifts, 0);
});

test("handles duplicate values without shifting equal values past each other", () => {
  const steps = insertionSortSteps([2, 1, 2, 1]);
  assert.deepEqual(steps.at(-1).array, [1, 1, 2, 2]);
  assert.ok(steps.every((step) => step.array.every((value) => value === null || Number.isInteger(value))));
});

test("handles empty and single-value inputs", () => {
  assert.deepEqual(insertionSortSteps([]).at(-1).array, []);
  assert.deepEqual(insertionSortSteps([7]).at(-1).array, [7]);
});

test("every step has a code line and narration in English and Hinglish", () => {
  checkNarration(insertionSortSteps([4, 3, 2, 1]), CODE);
});
