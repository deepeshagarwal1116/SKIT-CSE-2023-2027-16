import test from "node:test";
import assert from "node:assert/strict";

import { CODE, maximumPathSumSteps } from "./maximumPathSumSteps.js";
import { checkNarration } from "../stepChecks.js";
import { hasVisualizer } from "../../registry.js";
import { CURRICULUM } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";

const valuesOnPath = (result) => result.path.map((id) => result.nodes[id].value);

test("computes the standard LeetCode example maximum path", () => {
  const result = maximumPathSumSteps("-10, 9, 20, null, null, 15, 7");
  assert.equal(result.maxSum, 42);
  assert.deepEqual(valuesOnPath(result), [15, 20, 7]);
});

test("handles single node and all-negative trees", () => {
  const single = maximumPathSumSteps("-7");
  assert.equal(single.maxSum, -7);
  assert.deepEqual(valuesOnPath(single), [-7]);

  const negative = maximumPathSumSteps("-10, -20, -3");
  assert.equal(negative.maxSum, -3);
  assert.deepEqual(valuesOnPath(negative), [-3]);
});

test("handles positive, mixed, zero, skewed and root-crossing examples", () => {
  const positive = maximumPathSumSteps("1, 2, 3");
  assert.equal(positive.maxSum, 6);
  assert.deepEqual(valuesOnPath(positive), [2, 1, 3]);

  const mixed = maximumPathSumSteps("5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1");
  assert.equal(mixed.maxSum, 48);
  assert.deepEqual(valuesOnPath(mixed), [7, 11, 4, 5, 8, 13]);

  const skewed = maximumPathSumSteps("-10, -5, null, -2, null, -1");
  assert.equal(skewed.maxSum, -1);
  assert.deepEqual(valuesOnPath(skewed), [-1]);

  const throughRoot = maximumPathSumSteps("1, 2, 3");
  assert.ok(throughRoot.path.includes(throughRoot.root));
  const awayFromRoot = maximumPathSumSteps("-10, 9, 20, null, null, 15, 7");
  assert.ok(!awayFromRoot.path.includes(awayFromRoot.root));
});

test("ignores negative branches and keeps the through-node sum separate from return gain", () => {
  const result = maximumPathSumSteps("10, -5, 4");
  const ignored = result.steps.find((step) => step.phase === "ignore-left");
  assert.ok(ignored);
  assert.deepEqual(ignored.ignoredBranches, ["1"]);
  const candidate = result.steps.find((step) => step.current === result.root && step.phase === "candidate");
  assert.equal(candidate.leftGain, 0);
  assert.equal(candidate.rightGain, 4);
  assert.equal(candidate.currentPathSum, 14);
  const returned = result.steps.find((step) => step.current === result.root && step.phase === "propagate");
  assert.equal(returned.returnedContribution, 14);
  assert.deepEqual(returned.returnedPath, ["0", "2"]);
});

test("a negative root branch is excluded from a maximum path below it", () => {
  const result = maximumPathSumSteps("-10, 9, 20, null, null, 15, 7");
  const rootCandidate = result.steps.find((step) => step.current === result.root && step.phase === "candidate");
  assert.equal(rootCandidate.leftGain, 9);
  assert.equal(rootCandidate.rightGain, 35);
  assert.equal(rootCandidate.currentPathSum, 34);
  assert.equal(rootCandidate.globalMax, 42);
});

test("equal maximum paths use deterministic left-first postorder tie-breaking", () => {
  const result = maximumPathSumSteps("-100, 5, 5");
  assert.equal(result.maxSum, 5);
  assert.deepEqual(valuesOnPath(result), [5]);
  assert.deepEqual(result.path, ["1"]);
  const ties = result.steps.filter((step) => step.phase === "candidate" && !step.updatedGlobal);
  assert.ok(ties.length > 0);
});

test("supports duplicate-valued nodes as distinct positions in the tree", () => {
  const result = maximumPathSumSteps("1, 2, 2");
  assert.equal(result.maxSum, 5);
  assert.deepEqual(valuesOnPath(result), [2, 1, 2]);
});

test("initial, intermediate and final step schemas are complete", () => {
  const result = maximumPathSumSteps("2, -3, 4");
  const { steps } = result;
  assert.equal(steps[0].phase, "start");
  assert.deepEqual(steps[0].stack, []);
  assert.ok(steps.some((step) => step.phase === "call-left"));
  assert.ok(steps.some((step) => step.phase === "left-result"));
  assert.ok(steps.some((step) => step.phase === "call-right"));
  assert.ok(steps.some((step) => step.phase === "right-result"));
  assert.ok(steps.some((step) => step.phase === "candidate"));
  assert.ok(steps.some((step) => step.phase === "propagate"));
  for (const step of steps) {
    assert.ok(CODE[step.line]);
    assert.ok(Array.isArray(step.stack));
    assert.ok(Array.isArray(step.path));
    assert.ok(Array.isArray(step.bestPath));
    assert.ok(Array.isArray(step.candidatePath));
    assert.ok(Array.isArray(step.ignoredBranches));
    assert.ok(step.stack.every((frame) => ["enter", "left", "right"].includes(frame.stage)));
  }
  assert.equal(steps.at(-1).phase, "final");
  assert.equal(steps.at(-1).result, result.maxSum);
  assert.deepEqual(steps.at(-1).finalPath, result.path);
  assert.deepEqual(steps.at(-1).stack, []);
});

test("every step has English and Hinglish narration", () => {
  checkNarration(maximumPathSumSteps("5, -2, 8").steps, CODE);
  checkNarration(maximumPathSumSteps("-4").steps, CODE);
});

test("visualizer, curriculum and exactly twenty classified quiz questions are registered", () => {
  const id = "binary-tree-maximum-path-sum";
  assert.equal(hasVisualizer(id), true);
  assert.equal(CURRICULUM.flatMap((topic) => topic.algorithms).filter((algorithm) => algorithm.id === id).length, 1);
  const banks = QUIZ_BANKS.filter((bank) => bank.quizId === id);
  assert.equal(banks.length, 1);
  const { questions } = banks[0];
  assert.equal(questions.length, 20);
  assert.equal(new Set(questions.map((question) => question.id)).size, 20);
  assert.deepEqual(questions.reduce((counts, question) => {
    counts[question.difficulty] = (counts[question.difficulty] ?? 0) + 1;
    return counts;
  }, {}), { Easy: 7, Medium: 7, Hard: 6 });
  for (const question of questions) {
    assert.ok(question.prompt && question.explanation);
    assert.ok(question.options.length >= 2);
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length);
  }
});
