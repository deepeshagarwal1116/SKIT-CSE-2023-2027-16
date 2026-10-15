import test from "node:test";
import assert from "node:assert/strict";

import { CODE, quickSortSteps } from "./quickSortSteps.js";
import { checkNarration } from "../stepChecks.js";

test("sorts the input and ends with all pivots fixed", () => {
  const steps = quickSortSteps([8, 3, 1, 7, 0, 10, 2]);
  const last = steps.at(-1);
  assert.deepEqual(last.array, [0, 1, 2, 3, 7, 8, 10]);
  assert.equal(last.sortedPivots.length, 7);
});

test("counts partition comparisons and actual swaps", () => {
  const last = quickSortSteps([3, 1, 2]).at(-1);
  assert.equal(last.comparisons, 2);
  assert.equal(last.swaps, 2);
  assert.equal(last.partitions, 1);
});

test("handles duplicates and already sorted input", () => {
  assert.deepEqual(quickSortSteps([3, 1, 3, 2, 1]).at(-1).array, [1, 1, 2, 3, 3]);
  assert.deepEqual(quickSortSteps([1, 2, 3, 4]).at(-1).array, [1, 2, 3, 4]);
});

test("handles empty and single-value inputs", () => {
  assert.deepEqual(quickSortSteps([]).at(-1).array, []);
  assert.deepEqual(quickSortSteps([7]).at(-1).array, [7]);
});

test("shows the pivot partition boundary and scan pointer", () => {
  const steps = quickSortSteps([4, 2, 5, 1]);
  const compare = steps.find((step) => step.compare);
  const partitioned = steps.find((step) => step.message.startsWith("pivotIndex ="));

  assert.equal(compare.pivotIndex, 3);
  assert.equal(compare.scanIndex, 0);
  assert.equal(partitioned.array[partitioned.pivotIndex], 1);
  assert.ok(partitioned.sortedPivots.includes(partitioned.pivotIndex));
});

test("every step has a code line and narration in English and Hinglish", () => {
  checkNarration(quickSortSteps([4, 3, 2, 1]), CODE);
});
