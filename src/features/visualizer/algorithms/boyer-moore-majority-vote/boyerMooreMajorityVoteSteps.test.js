import test from "node:test";
import assert from "node:assert/strict";

import { QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { boyerMooreMajorityVoteSteps, CODE, parseBoyerMooreArray } from "./boyerMooreMajorityVoteSteps.js";

const expectedMajority = (array) => {
  const counts = new Map();
  for (const value of array) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].find(([, count]) => count > array.length / 2)?.[0] ?? null;
};

test("finds a strict majority and reports its verified frequency", () => {
  const result = boyerMooreMajorityVoteSteps([2, 2, 1, 1, 1, 2, 2]).at(-1);
  assert.equal(result.result, 2);
  assert.equal(result.occurrences, 4);
  assert.equal(result.found, true);
});

test("rejects a final candidate when it does not occur more than half the time", () => {
  const steps = boyerMooreMajorityVoteSteps([1, 2, 3, 1, 2, 3]);
  assert.equal(steps.find((step) => step.event === "candidate-ready").candidate, 2);
  assert.equal(steps.at(-1).occurrences, 2);
  assert.equal(steps.at(-1).result, null);
});

test("finds the majority for single-value, negative, and duplicate-heavy arrays", () => {
  for (const [array, expected] of [
    [[7], 7],
    [[-4, -4, 2], -4],
    [[0, 0, 0, -1, 2], 0],
    [[5, 1, 5, 5, 2, 5, 5], 5],
  ]) {
    assert.equal(boyerMooreMajorityVoteSteps(array).at(-1).result, expected);
  }
});

test("matches a frequency-count oracle for all small representative arrays without mutation", () => {
  for (let length = 1; length <= 7; length++) {
    const combinations = 3 ** length;
    for (let encoded = 0; encoded < combinations; encoded++) {
      const input = Array.from({ length }, (_, index) => Math.floor(encoded / (3 ** index)) % 3 - 1);
      const original = [...input];
      const result = boyerMooreMajorityVoteSteps(input).at(-1).result;
      assert.equal(result, expectedMajority(input), `input ${original}`);
      assert.deepEqual(input, original, "the input array is not mutated");
    }
  }
});

test("validates direct input and the visualizer parser", () => {
  assert.throws(() => boyerMooreMajorityVoteSteps([]), /at least one/);
  assert.throws(() => boyerMooreMajorityVoteSteps(Array(13).fill(1)), /12 numbers/);
  assert.throws(() => boyerMooreMajorityVoteSteps([1.5]), /whole numbers/);
  assert.throws(() => boyerMooreMajorityVoteSteps([1000]), /from -999 to 999/);

  assert.deepEqual(parseBoyerMooreArray("-2, 2 2"), [-2, 2, 2]);
  assert.throws(() => parseBoyerMooreArray(""), /at least one/);
  assert.throws(() => parseBoyerMooreArray("1, x"), /numbers only/);
  assert.throws(() => parseBoyerMooreArray("1.5"), /whole numbers/);
  assert.throws(() => parseBoyerMooreArray(Array(13).fill("1").join(",")), /12 numbers/);
});

test("all steps have valid English and Hinglish narration", () => {
  for (const array of [[2, 2, 1, 2], [1, 2, 3], [-3], [0, 1, 0, 1]]) {
    checkNarration(boyerMooreMajorityVoteSteps(array), CODE);
  }
});

test("Boyer–Moore Majority Vote has one curriculum entry and a lazy visualizer", () => {
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "boyer-moore-majority-vote").length, 1);
  assert.equal(hasVisualizer("boyer-moore-majority-vote"), true);
});
