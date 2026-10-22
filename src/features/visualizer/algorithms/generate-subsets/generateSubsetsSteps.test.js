import test from "node:test";
import assert from "node:assert/strict";

import { CODE, generateSubsetsSteps } from "./generateSubsetsSteps.js";
import { checkNarration } from "../stepChecks.js";

test("subset recursion generates every distinct subset, including the empty subset", () => {
  const result = generateSubsetsSteps(["A", "B", "C"]);
  assert.equal(result.outputs.length, 8);
  assert.deepEqual(result.outputs, [
    ["A", "B", "C"], ["A", "B"], ["A", "C"], ["A"],
    ["B", "C"], ["B"], ["C"], [],
  ]);
  assert.equal(Object.keys(result.nodes).length, 15);
});

test("subsets are attached to the decision tree leaves", () => {
  const result = generateSubsetsSteps(["X", "Y"]);
  const leaves = Object.values(result.nodes).filter((node) => node.subset !== undefined);
  assert.equal(leaves.length, 4);
  assert.deepEqual(new Set(leaves.map((node) => node.subset)), new Set(["X,Y", "X", "Y", "∅"]));
});

test("every subset step has matching code and English and Hinglish narration", () => {
  checkNarration(generateSubsetsSteps(["A", "B", "C"]).steps, CODE);
});

test("subset generation validates item count, labels, and duplicates", () => {
  assert.throws(() => generateSubsetsSteps([]), RangeError);
  assert.throws(() => generateSubsetsSteps(["A", "B", "C", "D", "E"]), RangeError);
  assert.throws(() => generateSubsetsSteps(["A", "A"]), /distinct/);
  assert.throws(() => generateSubsetsSteps([""]), /non-empty/);
  assert.throws(() => generateSubsetsSteps(["LONG"]), /3 characters/);
});
