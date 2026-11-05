import test from "node:test";
import assert from "node:assert/strict";

import { CODE, lcaSteps, parseBinaryTree } from "./lcaSteps.js";
import { checkNarration } from "../stepChecks.js";
import { hasVisualizer } from "../../registry.js";
import { CURRICULUM } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";

const tree = "3, 5, 1, 6, 2, 0, 8, null, null, 7, 4";
const run = (input, p, q) => lcaSteps(input, p, q);
const resultValue = ({ nodes, result }) => nodes[result]?.value ?? null;

test("finds the LCA for targets in different subtrees and at the root", () => {
  assert.equal(resultValue(run(tree, 6, 0)), 3);
  assert.equal(resultValue(run(tree, 5, 1)), 3);
});

test("handles one target as an ancestor of the other", () => {
  assert.equal(resultValue(run(tree, 5, 4)), 5);
  assert.equal(resultValue(run(tree, 3, 4)), 3);
});

test("finds targets within the same subtree and leaf targets", () => {
  assert.equal(resultValue(run(tree, 6, 4)), 5);
  assert.equal(resultValue(run(tree, 7, 4)), 2);
});

test("supports a skewed, non-BST binary tree", () => {
  const skewed = run("10, 4, null, 99, null, 22", 99, 22);
  assert.equal(resultValue(skewed), 99);
  assert.deepEqual(skewed.steps.at(-1).stack, []);
});

test("supports equal targets and rejects invalid or missing targets", () => {
  assert.equal(resultValue(run(tree, 5, 5)), 5);
  assert.throws(() => run(tree, 99, 5), /Both target values p and q must be in the tree/);
  assert.throws(() => run(tree, 5, 99), /Both target values p and q must be in the tree/);
  assert.throws(() => run("", 5, 5), /Enter a level-order binary tree/);
  assert.throws(() => run("null", 5, 5), /at least one node/);
});

test("parses level-order shape and validates malformed tree inputs", () => {
  const parsed = parseBinaryTree("1, null, 2, null, 3");
  assert.equal(parsed.nodes[parsed.root].right, "2");
  assert.equal(parsed.nodes["2"].right, "4");
  assert.throws(() => parseBinaryTree("1, null, null, 3"), /after all level-order parents/);
  assert.throws(() => parseBinaryTree("1, 1"), /unique node values/);
  assert.throws(() => parseBinaryTree("1, nope"), /whole numbers or null/);
});

test("initial, intermediate, and final steps have complete schemas", () => {
  const { steps, nodes, result } = run(tree, 6, 0);
  assert.equal(steps[0].phase, "start");
  assert.deepEqual(steps[0].stack, []);
  assert.ok(steps.some((step) => step.phase === "call-left"));
  assert.ok(steps.some((step) => step.phase === "left-result"));
  assert.ok(steps.some((step) => step.phase === "right-result"));
  assert.ok(steps.some((step) => step.phase === "combine"));
  for (const step of steps) {
    assert.ok(CODE[step.line]);
    assert.ok(Array.isArray(step.path));
    assert.ok(Array.isArray(step.stack));
    assert.ok(step.stack.every((frame) =>
      ["enter", "left", "right"].includes(frame.stage)
      && (frame.nodeId === null || nodes[frame.nodeId] !== undefined)
    ));
    assert.ok(["start", "call", "base-case", "return", "target", "call-left", "left-result", "call-right", "right-result", "combine", "propagate", "done"].includes(step.phase));
  }
  assert.equal(steps.at(-1).phase, "done");
  assert.equal(steps.at(-1).result, result);
  assert.equal(steps.at(-1).stack.length, 0);
});

test("every generated step has English and Hinglish narration", () => {
  checkNarration(run(tree, 6, 0).steps, CODE);
  checkNarration(run("1, null, 2", 1, 2).steps, CODE);
});

test("LCA visualizer and exactly twenty correctly classified quiz questions are registered", () => {
  const id = "lowest-common-ancestor";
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
