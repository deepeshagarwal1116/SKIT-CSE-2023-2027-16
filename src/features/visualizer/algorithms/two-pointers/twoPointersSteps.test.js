import test from "node:test";
import assert from "node:assert/strict";

import { QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { CODE, parseTwoPointersArray, twoPointersSteps } from "./twoPointersSteps.js";

test("finds a matching pair and returns its zero-based indices and values", () => {
  const steps = twoPointersSteps([1, 2, 4, 6, 8, 9, 11, 15], 17);
  const result = steps.at(-1);
  assert.equal(result.result, true);
  assert.deepEqual(result.pair, { indices: [1, 7], values: [2, 15] });
  assert.equal(result.comparisons, 2);
});

test("moves only the pointer that can bring the sum toward the target", () => {
  const steps = twoPointersSteps([1, 2, 4, 6, 8, 9, 11, 15], 13);
  const moveLeft = steps.find((step) => step.comparison === "too-small");
  const moveRight = steps.find((step) => step.comparison === "too-large");
  assert.deepEqual([moveLeft.left, moveLeft.right], [0, 6]);
  assert.deepEqual([moveRight.left, moveRight.right], [0, 7]);
});

test("returns no pair after the pointers meet or cross", () => {
  for (const [array, target] of [
    [[1, 2, 4, 8], 20],
    [[-8, -3, 0, 2, 5], -4],
  ]) {
    const steps = twoPointersSteps(array, target);
    assert.equal(steps.at(-1).result, false);
    assert.equal(steps.at(-1).line, 13);
  }
});

test("supports duplicate values and negative values", () => {
  assert.deepEqual(twoPointersSteps([-4, -1, -1, 3], -2).at(-1).pair, {
    indices: [1, 2],
    values: [-1, -1],
  });
  assert.deepEqual(twoPointersSteps([2, 2, 2], 4).at(-1).pair, {
    indices: [0, 2],
    values: [2, 2],
  });
});

test("handles a pair at either end and the smallest valid input", () => {
  assert.deepEqual(twoPointersSteps([1, 4], 5).at(-1).pair.indices, [0, 1]);
  assert.deepEqual(twoPointersSteps([1, 4, 6, 9], 10).at(-1).pair.indices, [0, 3]);
});

test("parses sorted integer arrays without silently sorting them", () => {
  assert.deepEqual(parseTwoPointersArray("-4, 0 2, 9"), [-4, 0, 2, 9]);
  assert.throws(() => parseTwoPointersArray("1, 3, 2"), /ascending order/);
  assert.throws(() => parseTwoPointersArray("1.5, 2"), /whole numbers/);
  assert.throws(() => parseTwoPointersArray("1"), /at least 2/);
  assert.throws(() => parseTwoPointersArray(""), /at least 2/);
  assert.throws(() => parseTwoPointersArray(Array(13).fill("1").join(",")), /12 numbers/);
});

test("rejects invalid direct inputs rather than producing a misleading trace", () => {
  assert.throws(() => twoPointersSteps([], 4), /at least two/);
  assert.throws(() => twoPointersSteps([1, 3, 2], 4), /ascending order/);
  assert.throws(() => twoPointersSteps([1, 2.5], 4), /whole numbers/);
  assert.throws(() => twoPointersSteps([1, 2], 2.5), /whole-number target/);
  assert.throws(() => twoPointersSteps([1, 1000], 1001), /from -999 to 999/);
  assert.throws(() => twoPointersSteps([1, 2], 1999), /from -1998 to 1998/);
  assert.throws(() => twoPointersSteps(Array(13).fill(1), 2), /12 numbers/);
});

test("every generated step has an existing line and English and Hinglish narration", () => {
  for (const steps of [
    twoPointersSteps([1, 2, 3, 4], 5),
    twoPointersSteps([1, 2, 4, 8], 20),
    twoPointersSteps([1, 2, 4, 8], 9),
  ]) {
    checkNarration(steps, CODE);
  }
});

test("Two Pointers is present once in the curriculum with a lazy visualizer", () => {
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "two-pointers").length, 1);
  assert.equal(hasVisualizer("two-pointers"), true);
});
