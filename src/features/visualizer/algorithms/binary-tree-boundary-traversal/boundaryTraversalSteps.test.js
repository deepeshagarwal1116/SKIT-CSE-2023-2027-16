import test from "node:test";
import assert from "node:assert/strict";

import { CODE, boundaryTraversalSteps } from "./boundaryTraversalSteps.js";
import { checkNarration } from "../stepChecks.js";
import { hasVisualizer } from "../../registry.js";
import { CURRICULUM } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";

const runValues = (input) => {
  const result = boundaryTraversalSteps(input);
  return { ...result, values: result.result.map((id) => result.nodes[id].value) };
};

test("traverses a full tree anti-clockwise in root, left, leaves, reversed right order", () => {
  const { values } = runValues("1, 2, 3, 4, 5, 6, 7");
  assert.deepEqual(values, [1, 2, 4, 5, 6, 7, 3]);
});

test("classifies root, left-boundary nodes, leaves and right-boundary nodes", () => {
  const { nodes, steps } = boundaryTraversalSteps("1, 2, 3, 4, 5, 6, 7");
  const finalRoles = steps.at(-1).roles;
  assert.equal(finalRoles["0"], "root");
  assert.equal(finalRoles["1"], "left-boundary");
  assert.equal(finalRoles["3"], "leaf");
  assert.equal(finalRoles["4"], "leaf");
  assert.equal(finalRoles["5"], "leaf");
  assert.equal(finalRoles["2"], "right-boundary");
  assert.equal(nodes["2"].value, 3);
});

test("handles empty and single-node trees without duplicates", () => {
  assert.deepEqual(runValues("").values, []);
  assert.deepEqual(runValues("null").values, []);
  const single = runValues("42");
  assert.deepEqual(single.values, [42]);
  assert.equal(new Set(single.result).size, single.result.length);
});

test("handles left-skewed and right-skewed trees", () => {
  assert.deepEqual(runValues("1, 2, null, 3, null, 4").values, [1, 2, 3, 4]);
  assert.deepEqual(runValues("1, null, 2, null, 3, null, 4").values, [1, 4, 3, 2]);
});

test("handles a root with one child and a root with only leaf children", () => {
  assert.deepEqual(runValues("1, 2").values, [1, 2]);
  assert.deepEqual(runValues("1, null, 2").values, [1, 2]);
  assert.deepEqual(runValues("1, 2, 3").values, [1, 2, 3]);
  assert.deepEqual(runValues("1, null, 2, 3").values, [1, 3, 2]);
});

test("handles missing children and never repeats a node in the output", () => {
  for (const input of [
    "1, 2, 3, null, 5, null, 7",
    "1, null, 2, 3",
    "1, 2, null, 3, 4",
    "1, 2, 3, 4, null, null, 7",
  ]) {
    const { result, values } = runValues(input);
    assert.equal(new Set(result).size, result.length, input);
    assert.equal(values.length, result.length, input);
  }
});

test("traversal steps expose initial, intermediate and final states", () => {
  const { steps, result } = boundaryTraversalSteps("1, 2, 3, 4, 5, 6, 7");
  assert.equal(steps[0].phase, "start");
  assert.deepEqual(steps[0].boundary, []);
  assert.ok(steps.some((step) => step.phase === "root"));
  assert.ok(steps.some((step) => step.phase === "left-boundary"));
  assert.ok(steps.some((step) => step.phase === "leaf"));
  assert.ok(steps.some((step) => step.phase === "right-boundary"));
  assert.ok(steps.some((step) => step.phase === "append-right"));
  for (const step of steps) {
    assert.ok(CODE[step.line]);
    assert.ok(Array.isArray(step.boundary));
    assert.ok(step.roles && typeof step.roles === "object");
    assert.equal(new Set(step.boundary).size, step.boundary.length);
  }
  assert.equal(steps.at(-1).phase, "done");
  assert.deepEqual(steps.at(-1).result, result);
  assert.deepEqual(steps.at(-1).boundary, result);
});

test("empty tree has a well-formed final step and narration", () => {
  const { steps, result } = boundaryTraversalSteps("null");
  assert.deepEqual(result, []);
  assert.equal(steps.at(-1).phase, "done");
  checkNarration(steps, CODE);
});

test("every traversal step has authored English and Hinglish narration", () => {
  checkNarration(boundaryTraversalSteps("1, 2, 3, 4, 5, 6, 7").steps, CODE);
  checkNarration(boundaryTraversalSteps("1").steps, CODE);
});

test("visualizer, curriculum and exactly twenty classified quiz questions are registered", () => {
  const id = "binary-tree-boundary-traversal";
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
