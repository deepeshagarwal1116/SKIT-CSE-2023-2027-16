import test from "node:test";
import assert from "node:assert/strict";
import { CODES, doublyListSteps, floydCycleSteps, mergeListSteps, reverseListSteps, singlyListSteps } from "./linkedListDemoSteps.js";

const valuesFrom = (values, next, head = 0) => {
  const result = [];
  for (let i = head, guard = 0; i >= 0 && i < values.length && guard < values.length; i = next[i], guard++) result.push(values[i]);
  return result;
};

test("singly linked traversal visits every node and has narration", () => {
  const steps = singlyListSteps([3, 5, 8]);
  assert.deepEqual(steps.filter((step) => step.line === 3).map((step) => step.curr), [0, 1, 2]);
  assert.ok(steps.every((step) => step.narration && CODES["singly-linked-list"][step.line]));
});

test("reverse-list visualization ends with the original values in reverse order", () => {
  const values = [1, 2, 3, 4];
  const final = reverseListSteps(values).at(-1);
  assert.deepEqual(valuesFrom(values, final.next, final.head), [4, 3, 2, 1]);
  assert.equal(final.line, 8);
});

test("sorted-list merge links every node in sorted order", () => {
  const { values, steps } = mergeListSteps([1, 4, 7], [2, 3, 8]);
  const final = steps.at(-1);
  assert.deepEqual(valuesFrom(values, final.next, final.head), [1, 2, 3, 4, 7, 8]);
});

test("Floyd demo reaches a meeting point in its cycle", () => {
  const steps = floydCycleSteps([1, 2, 3, 4]);
  assert.equal(steps.at(-1).result, true);
  assert.equal(steps.at(-1).slow, steps.at(-1).fast);
});

test("Floyd demo reports no cycle when fast reaches null", () => {
  const steps = floydCycleSteps([1, 2, 3, 4], false);
  assert.equal(steps.at(-1).result, false);
  assert.equal(steps.at(-1).line, 7);
});

test("doubly linked snapshots keep both directions connected", () => {
  const final = doublyListSteps([4, 5, 6]).at(-1);
  assert.deepEqual(final.next, [1, 2, 3]);
  assert.deepEqual(final.previous, [-1, 0, 1]);
  assert.ok(final.narration && CODES["doubly-linked-list"][final.line]);
});
