import test from "node:test";
import assert from "node:assert/strict";

import { CODE, morrisTraversal, morrisTraversalSteps } from "./morrisTraversalSteps.js";
import { checkNarration } from "../stepChecks.js";
import { hasVisualizer } from "../../registry.js";
import { CURRICULUM } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";

function createTree(input) {
  const tokens = input.split(",").map((token) => token.trim());
  if (!input.trim()) return null;
  const nodes = tokens.map((token, index) => token.toLowerCase() === "null"
    ? null
    : { value: Number(token), left: null, right: null, index });
  let next = 1;
  const queue = [nodes[0]];
  while (queue.length && next < nodes.length) {
    const parent = queue.shift();
    for (const side of ["left", "right"]) {
      if (next >= nodes.length) break;
      const child = nodes[next++];
      if (child) {
        parent[side] = child;
        queue.push(child);
      }
    }
  }
  return nodes[0];
}

function shape(node) {
  return node === null ? null : [node.index, node.value, shape(node.left), shape(node.right)];
}

function recursiveOrder(node, order) {
  if (node === null) return [];
  return order === "inorder"
    ? [...recursiveOrder(node.left, order), node.value, ...recursiveOrder(node.right, order)]
    : [node.value, ...recursiveOrder(node.left, order), ...recursiveOrder(node.right, order)];
}

const CASES = [
  { name: "empty", input: "", inorder: [], preorder: [] },
  { name: "single", input: "-5", inorder: [-5], preorder: [-5] },
  { name: "balanced", input: "4, 2, 6, 1, 3, 5, 7", inorder: [1, 2, 3, 4, 5, 6, 7], preorder: [4, 2, 1, 3, 6, 5, 7] },
  { name: "left-skewed", input: "1, 2, null, 3, null, 4", inorder: [4, 3, 2, 1], preorder: [1, 2, 3, 4] },
  { name: "right-skewed", input: "1, null, 2, null, 3, null, 4", inorder: [1, 2, 3, 4], preorder: [1, 2, 3, 4] },
  { name: "duplicate values", input: "2, 2, 2, 2, null, 2", inorder: [2, 2, 2, 2, 2], preorder: [2, 2, 2, 2, 2] },
];

test("Morris inorder and preorder match recursive traversal and restore every input tree", () => {
  for (const item of CASES) {
    for (const order of ["inorder", "preorder"]) {
      const root = createTree(item.input);
      const original = shape(root);
      assert.deepEqual(morrisTraversal(root, order), item[order], `${item.name}: ${order}`);
      assert.deepEqual(shape(root), original, `${item.name}: ${order} restores its structure`);
      assert.deepEqual(morrisTraversalSteps(item.input, order).result, item[order], `${item.name}: ${order} trace`);

      const parsed = createTree(item.input);
      assert.deepEqual(morrisTraversal(parsed, order), recursiveOrder(parsed, order), `${item.name}: ${order} recursive comparison`);
      assert.deepEqual(shape(parsed), original, `${item.name}: ${order} recursive comparison restores its structure`);
    }
  }
});

test("step traces show predecessor search, thread creation and removal, and a restored final tree", () => {
  for (const order of ["inorder", "preorder"]) {
    const trace = morrisTraversalSteps("1, 2, 3, 4, 5, 6, 7", order);
    assert.ok(trace.steps.some((step) => step.phase === "find-predecessor"));
    assert.ok(trace.steps.some((step) => step.phase === "advance-predecessor"));
    assert.ok(trace.steps.some((step) => step.phase === "create-thread"));
    assert.ok(trace.steps.some((step) => step.phase === "remove-thread"));
    assert.equal(trace.steps.at(-1).phase, "done");
    assert.equal(trace.steps.at(-1).treeRestored, true);
    assert.deepEqual(trace.steps.at(-1).threads, []);
    assert.deepEqual(trace.steps.at(-1).rightLinks, Object.fromEntries(Object.entries(trace.nodes).map(([id, node]) => [id, node.right])));
    checkNarration(trace.steps, CODE[order]);
  }
});

test("preorder visits on thread creation while inorder visits after thread removal", () => {
  const preorder = morrisTraversalSteps("2, 1, 3", "preorder");
  const inorder = morrisTraversalSteps("2, 1, 3", "inorder");
  assert.ok(preorder.steps.findIndex((step) => step.phase === "visit-preorder") < preorder.steps.findIndex((step) => step.phase === "move-left"));
  assert.ok(inorder.steps.findIndex((step) => step.phase === "remove-thread") < inorder.steps.findIndex((step) => step.phase === "visit-inorder"));
  assert.deepEqual(preorder.result, [2, 1, 3]);
  assert.deepEqual(inorder.result, [1, 2, 3]);
});

test("empty tree has no threads, output, or pointers to restore", () => {
  for (const order of ["inorder", "preorder"]) {
    const trace = morrisTraversalSteps("", order);
    assert.deepEqual(trace.result, []);
    assert.deepEqual(trace.steps.at(-1).threads, []);
    assert.equal(trace.steps.at(-1).treeRestored, true);
    checkNarration(trace.steps, CODE[order]);
  }
});

test("rejects unsupported traversal variants", () => {
  assert.throws(() => morrisTraversal(null, "postorder"), /Choose Morris inorder or Morris preorder/);
  assert.throws(() => morrisTraversalSteps("1", "postorder"), /Choose Morris inorder or Morris preorder/);
});

test("visualizer, Trees curriculum, and twenty-question quiz are integrated", () => {
  const id = "morris-traversal";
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
