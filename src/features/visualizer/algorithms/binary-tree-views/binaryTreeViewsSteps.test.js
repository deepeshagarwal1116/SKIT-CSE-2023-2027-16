import test from "node:test";
import assert from "node:assert/strict";

import { CODE, binaryTreeViewsSteps } from "./binaryTreeViewsSteps.js";
import { checkNarration } from "../stepChecks.js";
import { hasVisualizer } from "../../registry.js";
import { CURRICULUM } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";

const values = (input, view, approach = "bfs") => binaryTreeViewsSteps(input, view, approach).result;

test("computes all four views for a complete tree", () => {
  const input = "1, 2, 3, 4, 5, 6, 7";
  assert.deepEqual(values(input, "left"), [1, 2, 4]);
  assert.deepEqual(values(input, "right"), [1, 3, 7]);
  assert.deepEqual(values(input, "top"), [4, 2, 1, 3, 7]);
  assert.deepEqual(values(input, "bottom"), [4, 2, 6, 3, 7]);
});

test("left and right views support equivalent BFS and DFS approaches", () => {
  for (const view of ["left", "right"]) {
    for (const input of ["1, 2, 3, 4, 5, 6, 7", "1, 2, null, 3, null, 4", "1, null, 2, null, 3, null, 4"]) {
      assert.deepEqual(values(input, view, "dfs"), values(input, view, "bfs"));
    }
  }
});

test("top and bottom views resolve equal-depth horizontal-distance ties left to right", () => {
  const input = "1, 2, 3, null, 5, 4, null";
  assert.deepEqual(values(input, "top"), [2, 1, 3]);
  assert.deepEqual(values(input, "bottom"), [2, 4, 3]);
  const finalStep = binaryTreeViewsSteps(input, "bottom").steps.at(-1);
  assert.equal(finalStep.coordinates["4"].col, 0);
  assert.equal(finalStep.coordinates["5"].col, 0);
});

test("handles empty, single-node, skewed, negative, and duplicate-valued trees", () => {
  for (const view of ["left", "right", "top", "bottom"]) {
    assert.deepEqual(values("", view), []);
    assert.deepEqual(values("null", view), []);
    assert.deepEqual(values("-8", view), [-8]);
  }
  assert.deepEqual(values("1, 2, null, 3, null, 4", "top"), [4, 3, 2, 1]);
  assert.deepEqual(values("1, null, 2, null, 3, null, 4", "bottom"), [1, 2, 3, 4]);
  assert.deepEqual(values("0, -2, 2, -3, 1, -1, 3", "bottom"), [-3, -2, -1, 2, 3]);
  assert.deepEqual(values("1, 1, 1", "left"), [1, 1]);
});

test("rejects invalid views, approaches, and DFS for horizontal-distance views", () => {
  assert.throws(() => binaryTreeViewsSteps("1", "diagonal"), /Choose left, right, top, or bottom/);
  assert.throws(() => binaryTreeViewsSteps("1", "left", "breadth"), /Choose BFS or DFS/);
  assert.throws(() => binaryTreeViewsSteps("1", "top", "dfs"), /Top and bottom views use BFS/);
});

test("records queue, recursion stack, coordinates, selected nodes, and final output", () => {
  const bfs = binaryTreeViewsSteps("1, 2, 3, 4, 5, 6, 7", "bottom");
  assert.ok(bfs.steps.some((step) => step.phase === "queue-init"));
  assert.ok(bfs.steps.some((step) => step.phase === "enqueue-left"));
  assert.ok(bfs.steps.some((step) => step.phase === "enqueue-right"));
  for (const step of bfs.steps) {
    assert.ok(CODE[step.line]);
    assert.ok(Array.isArray(step.queue));
    assert.ok(Array.isArray(step.stack));
    assert.ok(Array.isArray(step.processed));
    assert.ok(step.coordinates && typeof step.coordinates === "object");
    assert.ok(Array.isArray(step.selected));
    assert.ok(Array.isArray(step.columns));
    assert.ok(Array.isArray(step.finalResult));
  }
  assert.equal(bfs.steps.at(-1).phase, "done");
  assert.deepEqual(bfs.steps.at(-1).result, bfs.result);

  const dfs = binaryTreeViewsSteps("1, 2, 3", "right", "dfs");
  assert.ok(dfs.steps.some((step) => step.phase === "recurse-right"));
  assert.ok(dfs.steps.some((step) => step.phase === "return"));
  assert.ok(dfs.steps.some((step) => step.stack.length > 1));
});

test("all BFS and DFS steps have valid narration and code lines", () => {
  for (const view of ["left", "right", "top", "bottom"]) {
    checkNarration(binaryTreeViewsSteps("1, 2, 3, 4, 5, 6, 7", view).steps, CODE);
  }
  for (const view of ["left", "right"]) {
    checkNarration(binaryTreeViewsSteps("1, 2, 3", view, "dfs").steps, CODE);
  }
  checkNarration(binaryTreeViewsSteps("", "left").steps, CODE);
});

test("visualizer, curriculum, and exactly twenty four-option quiz questions are registered", () => {
  const id = "binary-tree-views";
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
    assert.equal(question.options.length, 4);
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < 4);
  }
});
