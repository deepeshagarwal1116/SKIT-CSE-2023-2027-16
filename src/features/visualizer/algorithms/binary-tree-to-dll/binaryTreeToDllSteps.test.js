import test from "node:test";
import assert from "node:assert/strict";

import { binaryTreeToDllSteps, CODE, convertBinaryTreeToDLL } from "./binaryTreeToDllSteps.js";
import { checkNarration } from "../stepChecks.js";
import { hasVisualizer } from "../../registry.js";
import { CURRICULUM } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";

const values = (head) => {
  const result = [];
  for (let node = head; node !== null; node = node.right) result.push(node.value);
  return result;
};

const reverseValues = (tail) => {
  const result = [];
  for (let node = tail; node !== null; node = node.left) result.push(node.value);
  return result;
};

test("in-place conversion preserves inorder, bidirectional links, and endpoints", () => {
  const n1 = { value: 1, left: null, right: null };
  const n3 = { value: 3, left: null, right: null };
  const n2 = { value: 2, left: n1, right: n3 };
  const n5 = { value: 5, left: null, right: null };
  const n7 = { value: 7, left: null, right: null };
  const n6 = { value: 6, left: n5, right: n7 };
  const root = { value: 4, left: n2, right: n6 };

  const { head, tail } = convertBinaryTreeToDLL(root);
  assert.deepEqual(values(head), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(reverseValues(tail), [7, 6, 5, 4, 3, 2, 1]);
  assert.equal(head, n1);
  assert.equal(tail, n7);
  assert.equal(head.left, null);
  assert.equal(tail.right, null);
  for (const [left, right] of [[n1, n2], [n2, n3], [n3, root], [root, n5], [n5, n6], [n6, n7]]) {
    assert.equal(left.right, right);
    assert.equal(right.left, left);
  }
});

test("in-place conversion handles an empty tree and one node", () => {
  assert.deepEqual(convertBinaryTreeToDLL(null), { head: null, tail: null });
  const only = { value: -4, left: null, right: null };
  assert.deepEqual(convertBinaryTreeToDLL(only), { head: only, tail: only });
  assert.equal(only.left, null);
  assert.equal(only.right, null);
});

test("step generator preserves structural inorder for duplicates, negatives, and skewed trees", () => {
  assert.deepEqual(binaryTreeToDllSteps("0, -2, 2, -2, null, 2").result, [-2, -2, 0, 2, 2]);
  assert.deepEqual(binaryTreeToDllSteps("1, 2, null, 3, null, 4").result, [4, 3, 2, 1]);
  assert.deepEqual(binaryTreeToDllSteps("1, null, 2, null, 3").result, [1, 2, 3]);
  assert.deepEqual(binaryTreeToDllSteps("").result, []);
});

test("steps snapshot recursion, pointer updates, and final head/tail result", () => {
  const trace = binaryTreeToDllSteps("2, 1, 3");
  assert.ok(trace.steps.some((step) => step.phase === "connect" && step.links["0"].prev === "1" && step.links["1"].next === "0"));
  assert.ok(trace.steps.some((step) => step.stack.length > 1));
  assert.equal(trace.steps.at(-1).phase, "done");
  assert.deepEqual(trace.steps.at(-1).result, [1, 2, 3]);
  assert.equal(trace.steps.at(-1).head, "1");
  assert.equal(trace.steps.at(-1).tail, "2");
  assert.deepEqual(trace.steps.at(-1).order.map((id) => trace.steps.at(-1).links[id].next), ["0", "2", null]);
  assert.deepEqual(trace.steps.at(-1).order.map((id) => trace.steps.at(-1).links[id].prev), [null, "1", "0"]);
  for (const step of trace.steps) {
    assert.ok(CODE[step.line]);
    assert.ok(Array.isArray(step.order));
    assert.ok(Array.isArray(step.stack));
    assert.ok(step.links && typeof step.links === "object");
  }
  checkNarration(trace.steps, CODE);
  checkNarration(binaryTreeToDllSteps("").steps, CODE);
});

test("visualizer, curriculum, and twenty-question quiz are registered", () => {
  const id = "binary-tree-to-dll";
  assert.equal(hasVisualizer(id), true);
  assert.equal(CURRICULUM.flatMap((topic) => topic.algorithms).filter((algorithm) => algorithm.id === id).length, 1);
  const bank = QUIZ_BANKS.find((item) => item.quizId === id);
  assert.ok(bank);
  assert.equal(bank.questions.length, 20);
  assert.equal(new Set(bank.questions.map((question) => question.id)).size, 20);
  assert.deepEqual(bank.questions.reduce((counts, question) => {
    counts[question.difficulty] = (counts[question.difficulty] ?? 0) + 1;
    return counts;
  }, {}), { Easy: 7, Medium: 7, Hard: 6 });
  for (const question of bank.questions) {
    assert.ok(question.prompt && question.explanation);
    assert.equal(question.options.length, 4);
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < 4);
  }
});
