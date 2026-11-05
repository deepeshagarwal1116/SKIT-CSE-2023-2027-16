import test from "node:test";
import assert from "node:assert/strict";

import { QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { CODE, kadaneSteps, parseKadaneArray } from "./kadaneSteps.js";

test("finds the maximum subarray sum and bounds in the classic example", () => {
  const steps = kadaneSteps([-2, 1, -3, 4, -1, 2, 1, -5, 4]);
  assert.deepEqual(steps.at(-1).result, { sum: 6, start: 3, end: 6, values: [4, -1, 2, 1] });
});

test("handles single values and arrays containing only negative values", () => {
  assert.deepEqual(kadaneSteps([7]).at(-1).result, { sum: 7, start: 0, end: 0, values: [7] });
  assert.deepEqual(kadaneSteps([-8, -3, -6, -2, -5, -4]).at(-1).result, {
    sum: -2,
    start: 3,
    end: 3,
    values: [-2],
  });
});

test("keeps the earliest maximum when multiple subarrays tie", () => {
  assert.deepEqual(kadaneSteps([1, -1, 1]).at(-1).result, {
    sum: 1,
    start: 0,
    end: 0,
    values: [1],
  });
  assert.deepEqual(kadaneSteps([0, 0, 0]).at(-1).result, {
    sum: 0,
    start: 0,
    end: 0,
    values: [0],
  });
});

test("matches brute-force maximum-subarray results for representative arrays", () => {
  const arrays = [
    [3, -1, 4, 0],
    [-8, -2, 5],
    [0, 0, 0, 0],
    [5, -9, 6, 2, -1, 3],
  ];
  for (const array of arrays) {
    let expected = Number.NEGATIVE_INFINITY;
    for (let start = 0; start < array.length; start++) {
      let sum = 0;
      for (let end = start; end < array.length; end++) {
        sum += array[end];
        expected = Math.max(expected, sum);
      }
    }
    assert.equal(kadaneSteps(array).at(-1).result.sum, expected, `${array}`);
  }
});

test("validates arrays and parses visualizer input", () => {
  assert.throws(() => kadaneSteps([]), /at least one/);
  assert.throws(() => kadaneSteps(Array(13).fill(1)), /12 numbers/);
  assert.throws(() => kadaneSteps([1000]), /from -999 to 999/);
  assert.throws(() => kadaneSteps([1.5]), /whole numbers/);
  assert.deepEqual(parseKadaneArray("3, -1 4"), [3, -1, 4]);
  assert.throws(() => parseKadaneArray("1, x"), /numbers only/);
  assert.throws(() => parseKadaneArray(""), /at least one/);
});

test("every algorithm step has valid English and Hinglish narration", () => {
  checkNarration(kadaneSteps([-2, 1, -3, 4, -1, 2, 1, -5, 4]), CODE);
  checkNarration(kadaneSteps([-4, -2, -8]), CODE);
});

test("Kadane's Algorithm appears once in the curriculum with a lazy visualizer", () => {
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "kadanes-algorithm").length, 1);
  assert.equal(hasVisualizer("kadanes-algorithm"), true);
});
