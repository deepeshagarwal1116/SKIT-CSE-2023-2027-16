import test from "node:test";
import assert from "node:assert/strict";

import { CODE, permutationsSteps } from "./permutationsSteps.js";
import { checkNarration } from "../stepChecks.js";

test("permutations backtracking generates every ordering and restores the input", () => {
  const items = ["A", "B", "C"];
  const result = permutationsSteps(items);

  assert.deepEqual(result.outputs, [
    ["A", "B", "C"],
    ["A", "C", "B"],
    ["B", "A", "C"],
    ["B", "C", "A"],
    ["C", "B", "A"],
    ["C", "A", "B"],
  ]);
  assert.deepEqual(result.items, items);
  assert.deepEqual(result.steps.at(-1).items, items);
});

test("single-item input produces one permutation", () => {
  assert.deepEqual(permutationsSteps(["X"]).outputs, [["X"]]);
});

test("every permutation step has matching code and English and Hinglish narration", () => {
  checkNarration(permutationsSteps(["A", "B", "C"]).steps, CODE);
});

test("permutations validates item count, labels, and duplicates", () => {
  assert.throws(() => permutationsSteps([]), RangeError);
  assert.throws(() => permutationsSteps(["A", "B", "C", "D", "E"]), RangeError);
  assert.throws(() => permutationsSteps(["A", "A"]), /distinct/);
  assert.throws(() => permutationsSteps([""]), /non-empty/);
  assert.throws(() => permutationsSteps(["LONG"]), /3 characters/);
});
