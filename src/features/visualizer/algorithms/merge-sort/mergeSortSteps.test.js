import test from "node:test";
import assert from "node:assert/strict";

import { CODE, mergeSortSteps } from "./mergeSortSteps.js";
import { checkNarration } from "../stepChecks.js";

test("sorts the input and ends with the full sorted array", () => {
  const steps = mergeSortSteps([8, 3, 5, 4, 7, 6, 1, 2]);
  assert.deepEqual(steps.at(-1).array, [1, 2, 3, 4, 5, 6, 7, 8]);
});

test("counts comparisons and writes while merging", () => {
  const last = mergeSortSteps([4, 1, 3, 2]).at(-1);
  assert.equal(last.comparisons, 5);
  assert.equal(last.writes, 8);
});

test("handles already sorted, reverse-sorted, and duplicate values", () => {
  assert.deepEqual(mergeSortSteps([1, 2, 3, 4]).at(-1).array, [1, 2, 3, 4]);
  assert.deepEqual(mergeSortSteps([4, 3, 2, 1]).at(-1).array, [1, 2, 3, 4]);
  assert.deepEqual(mergeSortSteps([3, 1, 3, 2, 1]).at(-1).array, [1, 1, 2, 3, 3]);
});

test("handles empty and single-value inputs", () => {
  assert.deepEqual(mergeSortSteps([]).at(-1).array, []);
  assert.deepEqual(mergeSortSteps([7]).at(-1).array, [7]);
});

test("reveals recursive ranges from the root and marks ranges sorted bottom-up", () => {
  const steps = mergeSortSteps([4, 3, 2, 1]);
  const rootCall = steps.find((step) => step.line === 1 && step.lo === 0 && step.hi === 3);
  const leftLeafCall = steps.find((step) => step.line === 1 && step.lo === 0 && step.hi === 0);
  const finalMerge = steps.find((step) => step.line === 19 && step.lo === 0 && step.hi === 3);

  assert.deepEqual(rootCall.visibleRanges, ["0-3"]);
  assert.ok(leftLeafCall.visibleRanges.includes("0-3"));
  assert.ok(leftLeafCall.visibleRanges.includes("0-1"));
  assert.ok(leftLeafCall.visibleRanges.includes("0-0"));
  assert.ok(!leftLeafCall.sortedRanges.includes("0-3"));
  assert.ok(finalMerge.sortedRanges.includes("0-0"));
  assert.ok(finalMerge.sortedRanges.includes("0-1"));
  assert.ok(finalMerge.sortedRanges.includes("0-3"));
});

test("shows the split target when the recursion step is active", () => {
  const steps = mergeSortSteps([4, 3, 2, 1]);
  const splitLeft = steps.find((step) => step.line === 4 && step.lo === 0 && step.hi === 3);
  const splitRight = steps.find((step) => step.line === 5 && step.lo === 0 && step.hi === 3);

  assert.ok(splitLeft.visibleRanges.includes("0-1"));
  assert.ok(!splitLeft.visibleRanges.includes("2-3"));
  assert.ok(splitRight.visibleRanges.includes("0-1"));
  assert.ok(splitRight.visibleRanges.includes("2-3"));
});

test("tree range values stay stable during a merge and update after the parent is complete", () => {
  const steps = mergeSortSteps([4, 3, 2, 1]);
  const rootMerge = steps.find((step) => step.line === 8 && step.lo === 0 && step.hi === 3);
  const partialRootWrite = steps.find((step) => step.written && step.lo === 0 && step.hi === 3);
  const completedRootMerge = steps.find((step) => step.line === 19 && step.lo === 0 && step.hi === 3);

  assert.deepEqual(rootMerge.rangeValues["0-3"], [4, 3, 2, 1]);
  assert.deepEqual(partialRootWrite.rangeValues["0-3"], [4, 3, 2, 1]);
  assert.deepEqual(completedRootMerge.rangeValues["0-3"], [1, 2, 3, 4]);
});

test("every step has a code line and narration in English and Hinglish", () => {
  checkNarration(mergeSortSteps([4, 3, 2, 1]), CODE);
});
