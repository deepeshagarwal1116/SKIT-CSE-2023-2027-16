import test from "node:test";
import assert from "node:assert/strict";

import { CODE, lcaSteps } from "./lcaSteps.js";
import { checkNarration } from "../stepChecks.js";

const values = [50, 30, 70, 20, 40, 60, 80];
const answer = (p, q) => {
  const { nodes, steps } = lcaSteps(values, p, q);
  return { value: nodes[steps.at(-1).current].value, steps };
};

test("finds the lowest common ancestor in different positions", () => {
  assert.equal(answer(20, 40).value, 30);
  assert.equal(answer(20, 80).value, 50);
  assert.equal(answer(60, 80).value, 70);
  assert.equal(answer(40, 60).value, 50);
});

test("a node can be its own ancestor", () => {
  assert.equal(answer(30, 40).value, 30);
  assert.equal(answer(50, 80).value, 50);
  assert.equal(answer(30, 30).value, 30);
  assert.match(answer(30, 40).steps.at(-2).narration, /itself one of the two keys/);
});

test("the order of p and q does not matter", () => {
  assert.equal(answer(80, 20).value, 50);
  assert.equal(answer(40, 20).value, 30);
});

test("the walk goes down one level per step and then stops at the split", () => {
  const { steps } = answer(20, 40);
  assert.deepEqual(steps.map((s) => s.path.length).slice(0, 3), [0, 1, 2]);
  const split = steps.at(-2);
  assert.equal(split.line, 5);
  assert.equal(split.marks[split.current], "done");
});

test("the final step highlights the routes from the answer down to p and q", () => {
  const { nodes, steps } = lcaSteps(values, 20, 80);
  const final = steps.at(-1);
  const highlighted = final.path.map((id) => nodes[id].value).sort((a, b) => a - b);
  assert.deepEqual(highlighted, [20, 30, 50, 70, 80]);
});

test("rejects keys that are not in the tree", () => {
  assert.throws(() => lcaSteps(values, 20, 99), /in the tree/);
});

test("every step has a code line and narration in English and Hinglish", () => {
  for (const [p, q] of [[20, 40], [20, 80], [30, 40], [50, 50]]) checkNarration(lcaSteps(values, p, q).steps, CODE);
});
