import test from "node:test";
import assert from "node:assert/strict";

import { QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { CODE, parsePrefixSumArray, prefixSumSteps } from "./prefixSumSteps.js";

test("builds a leading-zero prefix array and answers an inclusive middle range", () => {
  const steps = prefixSumSteps([2, 4, 1, 7, 3, 6], 1, 4);
  assert.deepEqual(steps.at(-1).prefix, [0, 2, 6, 7, 14, 17, 23]);
  assert.equal(steps.at(-1).result, 15);
  assert.equal(steps.at(-1).sum, 15);
});

test("answers ranges starting at zero and covering the full array", () => {
  assert.equal(prefixSumSteps([3, -2, 5], 0, 1).at(-1).result, 1);
  assert.equal(prefixSumSteps([3, -2, 5], 0, 2).at(-1).result, 6);
});

test("supports a single-element range, negative values, and zero totals", () => {
  assert.equal(prefixSumSteps([4, -7, 3], 1, 1).at(-1).result, -7);
  assert.equal(prefixSumSteps([-5, 5, 0], 0, 1).at(-1).result, 0);
  assert.equal(prefixSumSteps([0], 0, 0).at(-1).result, 0);
});

test("matches direct summation for every range in representative arrays", () => {
  for (const array of [[3, -1, 4, 0], [-8, -2, 5], [0, 0, 0, 0]]) {
    for (let left = 0; left < array.length; left++) {
      for (let right = left; right < array.length; right++) {
        const expected = array.slice(left, right + 1).reduce((sum, value) => sum + value, 0);
        assert.equal(prefixSumSteps(array, left, right).at(-1).result, expected, `${array} [${left}, ${right}]`);
      }
    }
  }
});

test("records every prefix value as it is built and counts loop checks", () => {
  const steps = prefixSumSteps([2, 3, 5], 0, 2);
  const stores = steps.filter((step) => step.event === "store");
  assert.deepEqual(stores.map((step) => step.prefix), [[0, 2, null, null], [0, 2, 5, null], [0, 2, 5, 10]]);
  assert.equal(steps.at(-1).comparisons, 4);
});

test("uses the half-open prefix boundary formula for inclusive ranges", () => {
  const answer = prefixSumSteps([4, 8, 2, 6], 1, 2).at(-1);
  assert.equal(answer.message, "rangeSum(1, 2) = 10");
  assert.equal(answer.prefix[answer.right + 1] - answer.prefix[answer.left], answer.result);
});

test("parses arrays without sorting and enforces visualizer input limits", () => {
  assert.deepEqual(parsePrefixSumArray("3, -1 4"), [3, -1, 4]);
  assert.throws(() => parsePrefixSumArray(""), /at least one/);
  assert.throws(() => parsePrefixSumArray("1, x"), /numbers only/);
  assert.throws(() => parsePrefixSumArray("1.5, 2"), /whole numbers/);
  assert.throws(() => parsePrefixSumArray("1000"), /from -999 to 999/);
  assert.throws(() => parsePrefixSumArray(Array(13).fill("1").join(",")), /12 numbers/);
});

test("rejects invalid array values and range indices", () => {
  assert.throws(() => prefixSumSteps([], 0, 0), /at least one/);
  assert.throws(() => prefixSumSteps(Array(13).fill(1), 0, 1), /12 numbers/);
  assert.throws(() => prefixSumSteps([1, 1000], 0, 1), /from -999 to 999/);
  assert.throws(() => prefixSumSteps([1, 2], -1, 1), /left index/);
  assert.throws(() => prefixSumSteps([1, 2], 0, 2), /right index/);
  assert.throws(() => prefixSumSteps([1, 2], 1, 0), /right index/);
  assert.throws(() => prefixSumSteps([1, 2], 0.5, 1), /left index/);
});

test("every build and query step has valid English and Hinglish narration", () => {
  for (const steps of [
    prefixSumSteps([1, 2, 3], 0, 2),
    prefixSumSteps([-5, 1, 4, 0], 1, 3),
  ]) {
    checkNarration(steps, CODE);
  }
});

test("Prefix Sum appears once in the curriculum with a lazy visualizer", () => {
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "prefix-sum").length, 1);
  assert.equal(hasVisualizer("prefix-sum"), true);
});
