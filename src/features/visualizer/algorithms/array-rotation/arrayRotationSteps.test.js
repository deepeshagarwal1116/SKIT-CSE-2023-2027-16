import test from "node:test";
import assert from "node:assert/strict";

import { QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { arrayRotationSteps, CODE, parseArrayRotationArray } from "./arrayRotationSteps.js";

const directRotation = (array, k) => {
  if (!array.length) return [];
  const shift = ((k % array.length) + array.length) % array.length;
  return [...array.slice(-shift), ...array.slice(0, -shift)];
};

test("rotates right using the three reversal stages", () => {
  const steps = arrayRotationSteps([1, 2, 3, 4, 5, 6, 7], 3);
  assert.deepEqual(steps.at(-1).result, [5, 6, 7, 1, 2, 3, 4]);
  assert.deepEqual(
    steps.filter((step) => step.event === "call").map((step) => step.array),
    [
      [1, 2, 3, 4, 5, 6, 7],
      [7, 6, 5, 4, 3, 2, 1],
      [5, 6, 7, 4, 3, 2, 1],
    ]
  );
});

test("handles zero, full-length, oversized, negative, and single-item rotations", () => {
  assert.deepEqual(arrayRotationSteps([1, 2, 3], 0).at(-1).result, [1, 2, 3]);
  assert.deepEqual(arrayRotationSteps([1, 2, 3], 3).at(-1).result, [1, 2, 3]);
  assert.deepEqual(arrayRotationSteps([1, 2, 3], 8).at(-1).result, [2, 3, 1]);
  assert.deepEqual(arrayRotationSteps([1, 2, 3], -1).at(-1).result, [2, 3, 1]);
  assert.deepEqual(arrayRotationSteps([8], -200).at(-1).result, [8]);
});

test("matches direct rotation for all supported counts in representative arrays", () => {
  for (const array of [[1], [1, 2], [4, -2, 7, 0], [9, 3, 5, 1, 8]]) {
    for (let k = -2 * array.length; k <= 2 * array.length; k++) {
      const original = [...array];
      const result = arrayRotationSteps(array, k).at(-1).result;
      assert.deepEqual(result, directRotation(array, k), `${array} rotated by ${k}`);
      assert.deepEqual(array, original, "the input array is not mutated");
    }
  }
});

test("validates arrays and rotation counts", () => {
  assert.throws(() => arrayRotationSteps([], 1), /at least one/);
  assert.throws(() => arrayRotationSteps(Array(13).fill(1), 1), /12 numbers/);
  assert.throws(() => arrayRotationSteps([1000], 1), /from -999 to 999/);
  assert.throws(() => arrayRotationSteps([1.5], 1), /whole numbers/);
  assert.throws(() => arrayRotationSteps([1, 2], 1.5), /whole-number rotation count/);
  assert.throws(() => arrayRotationSteps([1, 2], Number.MAX_SAFE_INTEGER + 1), /whole-number rotation count/);
});

test("parses arrays and rejects malformed or out-of-range input", () => {
  assert.deepEqual(parseArrayRotationArray("3, -1 4"), [3, -1, 4]);
  assert.throws(() => parseArrayRotationArray(""), /at least one/);
  assert.throws(() => parseArrayRotationArray("1, x"), /numbers only/);
  assert.throws(() => parseArrayRotationArray("1.5, 2"), /whole numbers/);
  assert.throws(() => parseArrayRotationArray("1000"), /from -999 to 999/);
  assert.throws(() => parseArrayRotationArray(Array(13).fill("1").join(",")), /12 numbers/);
});

test("every rotation step has valid English and Hinglish narration", () => {
  checkNarration(arrayRotationSteps([1, 2, 3, 4, 5], 2), CODE);
  checkNarration(arrayRotationSteps([1, 2, 3], -1), CODE);
});

test("Array Rotation appears once in the curriculum with a lazy visualizer", () => {
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "array-rotation").length, 1);
  assert.equal(hasVisualizer("array-rotation"), true);
});
