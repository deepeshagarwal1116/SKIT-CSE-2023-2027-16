import test from "node:test";
import assert from "node:assert/strict";
import { CODE, knapsackSteps } from "./knapsackSteps.js";
import { checkNarration } from "../stepChecks.js";
import { hasVisualizer } from "../../registry.js";
import { CURRICULUM } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";

const finalStep = (weights, values, capacity) => knapsackSteps(weights, values, capacity).at(-1);

test("chooses a maximum-value set without exceeding capacity", () => {
  const result = finalStep([2, 3, 4, 5], [3, 4, 5, 6], 8);
  assert.equal(result.result, 10);
  assert.deepEqual(result.selectedItems, [1, 3]);
  assert.equal(result.totalWeight, 8);
});

test("handles zero capacity, oversized items, and ties by skipping", () => {
  assert.equal(finalStep([1, 2], [4, 8], 0).result, 0);
  assert.equal(finalStep([5], [10], 2).result, 0);
  const tied = finalStep([1, 1], [1, 1], 1);
  assert.equal(tied.result, 1);
  assert.deepEqual(tied.selectedItems, [0]);
});

test("rejects malformed or invalid knapsack input", () => {
  assert.throws(() => knapsackSteps([], [], 3), /at least one item/);
  assert.throws(() => knapsackSteps([1, 2], [3], 3), /one value for every/);
  assert.throws(() => knapsackSteps([0], [3], 3), /weights must be positive/);
  assert.throws(() => knapsackSteps([1], [-1], 3), /values must be non-negative/);
  assert.throws(() => knapsackSteps([1], [3], -1), /Capacity must be/);
});

test("every state has a correctly shaped table and a valid code narration", () => {
  const steps = knapsackSteps([2, 3], [4, 5], 4);
  for (const step of steps) {
    assert.equal(step.dp.length, 3);
    assert.ok(step.dp.every((row) => row.length === 5));
    assert.ok(step.dp.every((row) => row.every((value) => value === null || Number.isInteger(value))));
    assert.ok(["start", "initialize", "item", "fill", "backtrack", "done"].includes(step.phase));
  }
  assert.ok(steps.at(-1).dp.every((row) => row.every(Number.isInteger)));
  checkNarration(steps, CODE);
});

test("0/1 Knapsack visualizer, curriculum card, and quiz use the canonical id", () => {
  const id = "knapsack-01";
  assert.equal(hasVisualizer(id), true);
  assert.equal(CURRICULUM.flatMap((topic) => topic.algorithms).filter((algorithm) => algorithm.id === id).length, 1);
  const banks = QUIZ_BANKS.filter((bank) => bank.quizId === id);
  assert.equal(banks.length, 1);
  assert.equal(banks[0].questions.length, 15);
});
