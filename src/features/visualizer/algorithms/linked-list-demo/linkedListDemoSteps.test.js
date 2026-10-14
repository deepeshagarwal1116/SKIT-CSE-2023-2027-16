import test from "node:test";
import assert from "node:assert/strict";
import { CODES, SLL_CODES, doublyListSteps, floydCycleSteps, mergeListSteps, reverseListSteps, singlyListOperationSteps, singlyListSteps } from "./linkedListDemoSteps.js";
import { checkNarration } from "../stepChecks.js";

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

const logicalValues = (step) => valuesFrom(step.values, step.next, step.head);

test("SLL traversal includes empty, single-node, and duplicate-valued lists", () => {
  assert.deepEqual(logicalValues(singlyListOperationSteps([], "traverse").at(-1)), []);
  assert.deepEqual(logicalValues(singlyListOperationSteps([4], "traverse").at(-1)), [4]);
  const duplicateSteps = singlyListOperationSteps([4, 4, 2], "traverse");
  assert.deepEqual(duplicateSteps.filter((step) => step.line === 3).map((step) => step.values[step.curr]), [4, 4, 2]);
});

test("SLL inserts at the head, tail, and zero-based positions", () => {
  assert.deepEqual(logicalValues(singlyListOperationSteps([2, 3], "insert-head", { value: 1 }).at(-1)), [1, 2, 3]);
  assert.deepEqual(logicalValues(singlyListOperationSteps([1, 2], "insert-tail", { value: 3 }).at(-1)), [1, 2, 3]);
  assert.deepEqual(logicalValues(singlyListOperationSteps([1, 3], "insert-position", { value: 2, position: 1 }).at(-1)), [1, 2, 3]);
  assert.deepEqual(logicalValues(singlyListOperationSteps([], "insert-tail", { value: 5 }).at(-1)), [5]);
  assert.deepEqual(logicalValues(singlyListOperationSteps([], "insert-head", { value: 5 }).at(-1)), [5]);
  assert.deepEqual(logicalValues(singlyListOperationSteps([], "insert-position", { value: 5, position: 0 }).at(-1)), [5]);
  assert.ok(singlyListOperationSteps([1, 2], "insert-position", { value: 9, position: 1 }).some((step) => step.line === 5));
  for (const step of [
    singlyListOperationSteps([1, 2], "insert-head", { value: 0 }).at(-1),
    singlyListOperationSteps([1, 2], "insert-tail", { value: 3 }).at(-1),
    singlyListOperationSteps([1, 3], "insert-position", { value: 2, position: 1 }).at(-1),
  ]) {
    assert.equal(step.next[step.curr], undefined);
    assert.equal(step.next[step.prev], step.next.length);
  }
});

test("SLL deletes from the head, tail, position, and first matching value", () => {
  assert.deepEqual(logicalValues(singlyListOperationSteps([1, 2, 3], "delete-head").at(-1)), [2, 3]);
  assert.deepEqual(logicalValues(singlyListOperationSteps([1, 2, 3], "delete-tail").at(-1)), [1, 2]);
  assert.deepEqual(logicalValues(singlyListOperationSteps([1, 2, 3], "delete-position", { position: 1 }).at(-1)), [1, 3]);
  assert.deepEqual(logicalValues(singlyListOperationSteps([1, 2, 1], "delete-value", { value: 1 }).at(-1)), [2, 1]);
  assert.deepEqual(logicalValues(singlyListOperationSteps([7], "delete-head").at(-1)), []);
  assert.deepEqual(logicalValues(singlyListOperationSteps([7], "delete-tail").at(-1)), []);
});

test("SLL handles empty deletes and missing deletion targets without changing the list", () => {
  for (const operation of ["delete-head", "delete-tail"]) {
    const step = singlyListOperationSteps([], operation).at(-1);
    assert.deepEqual(step.finalValues, []);
    assert.match(step.result, /empty/);
  }
  const missingValue = singlyListOperationSteps([1, 2], "delete-value", { value: 9 });
  assert.deepEqual(missingValue.at(-1).finalValues, [1, 2]);
  assert.match(missingValue.at(-1).result, /not found/);
  assert.ok(missingValue.some((step) => step.line === 3 && step.curr === 2));
});

test("SLL validates values, positions, sizes, and operation names", () => {
  assert.throws(() => singlyListOperationSteps([100], "traverse"), /0 to 99/);
  assert.throws(() => singlyListOperationSteps([1.5], "traverse"), /whole-number/);
  assert.throws(() => singlyListOperationSteps([1, 2, 3, 4, 5, 6], "insert-tail", { value: 7 }), /at most 6/);
  assert.throws(() => singlyListOperationSteps([1], "insert-head", { value: -1 }), /inserted value/);
  assert.throws(() => singlyListOperationSteps([1, 2, 3, 4, 5, 6, 7], "traverse"), /up to 6/);
  assert.throws(() => singlyListOperationSteps([1], "insert-position", { value: 2, position: 2 }), /Insertion position/);
  assert.throws(() => singlyListOperationSteps([1], "insert-position", { value: 2, position: Number.NaN }), /Insertion position/);
  assert.throws(() => singlyListOperationSteps([1], "delete-position", { position: 1 }), /Deletion position/);
  assert.throws(() => singlyListOperationSteps([], "delete-position", { position: 0 }), /empty list/);
  assert.throws(() => singlyListOperationSteps([], "no-op"), /supported/);
  assert.throws(() => singlyListOperationSteps(null, "traverse"), /Provide list values/);
});

test("SLL operation steps are deterministic, carry pointer/link snapshots, and have authored narration", () => {
  const scenarios = [
    ["traverse", [1, 2], {}],
    ["insert-head", [1, 2], { value: 0 }],
    ["insert-tail", [1, 2], { value: 3 }],
    ["insert-position", [1, 3], { value: 2, position: 1 }],
    ["delete-head", [1, 2], {}],
    ["delete-tail", [1, 2], {}],
    ["delete-position", [1, 2], { position: 1 }],
    ["delete-value", [1, 2], { value: 1 }],
  ];
  for (const [operation, values, options] of scenarios) {
    const steps = singlyListOperationSteps(values, operation, options);
    assert.deepEqual(steps, singlyListOperationSteps(values, operation, options));
    assert.ok(steps.every((step) => Array.isArray(step.values) && Array.isArray(step.next)));
    checkNarration(steps, SLL_CODES[operation]);
  }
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
