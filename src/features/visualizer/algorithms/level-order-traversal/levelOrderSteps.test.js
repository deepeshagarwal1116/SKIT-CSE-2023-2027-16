import test from "node:test";
import assert from "node:assert/strict";

import { CODE, levelOrderSteps } from "./levelOrderSteps.js";
import { checkNarration } from "../stepChecks.js";

const finalOutput = (values) => levelOrderSteps(values).steps.at(-1).output;

test("visits the tree level by level, left to right", () => {
  assert.deepEqual(finalOutput([50, 30, 70, 20, 40, 60, 80]), [50, 30, 70, 20, 40, 60, 80]);
  // Insertion order is 10, 5, 3, 15, 7 but the levels are [10], [5, 15], [3, 7].
  assert.deepEqual(finalOutput([10, 5, 3, 15, 7]), [10, 5, 15, 3, 7]);
});

test("a chain and a single node work", () => {
  assert.deepEqual(finalOutput([1, 2, 3]), [1, 2, 3]);
  assert.deepEqual(finalOutput([9]), [9]);
});

test("levels start at 1 for the root and grow by one per generation", () => {
  const { nodes, root, steps } = levelOrderSteps([10, 5, 3, 15, 7]);
  const levels = steps.at(-1).level;
  assert.equal(levels[root], 1);
  assert.equal(levels[nodes[root].left], 2);
  assert.equal(levels[nodes[nodes[root].left].left], 3);
});

test("the queue never holds a node that was already visited, and ends empty", () => {
  const { steps } = levelOrderSteps([50, 30, 70, 20, 40, 60, 80]);
  for (const s of steps) assert.ok(s.queue.every((id) => !s.order[id]), `step ${s.message}`);
  assert.deepEqual(steps.at(-1).queue, []);
});

test("the queue is as wide as the widest level at most", () => {
  const { steps } = levelOrderSteps([50, 30, 70, 20, 40, 60, 80]);
  assert.equal(Math.max(...steps.map((s) => s.queue.length)), 4);
});

test("every step has a code line and narration in English and Hinglish", () => {
  checkNarration(levelOrderSteps([5, 3, 8, 1]).steps, CODE);
  checkNarration(levelOrderSteps([7]).steps, CODE);
});
