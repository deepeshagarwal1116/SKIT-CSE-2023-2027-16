import test from "node:test";
import assert from "node:assert/strict";

import { CODE, mergeKSteps, parseLists } from "./mergeKSteps.js";
import { checkNarration } from "../stepChecks.js";

const last = (lists) => mergeKSteps(lists).steps.at(-1);
const values = (step) => step.merged.map((m) => m.value);

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

test("merges the classic example [1,4,5], [1,3,4], [2,6]", () => {
  const end = last([[1, 4, 5], [1, 3, 4], [2, 6]]);
  assert.deepEqual(values(end), [1, 1, 2, 3, 4, 4, 5, 6]);
  // Ties go to the lower list number.
  assert.deepEqual(end.merged.slice(0, 2), [{ value: 1, list: 0 }, { value: 1, list: 1 }]);
  assert.deepEqual(end.taken, [3, 3, 2]);
});

test("the heap never holds more than one node per list", () => {
  const { steps } = mergeKSteps([[1, 2, 3], [4, 5], [0, 9, 10]]);
  for (const s of steps) {
    assert.ok(s.heap.length <= 3);
    const lists = s.heap.map((e) => e.list);
    assert.equal(new Set(lists).size, lists.length, s.message);
  }
});

test("the heap root is always the smallest entry", () => {
  const { steps } = mergeKSteps([[5, 8], [1, 9], [3, 4, 7], [2]]);
  for (const s of steps) {
    if (!s.heap.length) continue;
    assert.equal(s.heap[0].value, Math.min(...s.heap.map((e) => e.value)), s.message);
  }
});

test("empty lists are skipped, and all-empty input gives an empty result", () => {
  assert.deepEqual(values(last([[], [2, 3], []])), [2, 3]);
  const { steps } = mergeKSteps([[], []]);
  assert.equal(steps.at(-1).line, 10);
  assert.deepEqual(steps.at(-1).merged, []);
});

test("random inputs match a plain sort", () => {
  const rand = rng(23);
  for (let run = 0; run < 200; run += 1) {
    const k = 2 + Math.floor(rand() * 3);
    const lists = Array.from({ length: k }, () =>
      Array.from({ length: Math.floor(rand() * 5) }, () => Math.floor(rand() * 100)).sort((a, b) => a - b)
    );
    const want = lists.flat().sort((a, b) => a - b);
    assert.deepEqual(values(last(lists)), want, JSON.stringify(lists));
  }
});

test("parseLists reads lists separated by | and rejects bad input", () => {
  assert.deepEqual(parseLists("1, 4, 5 | 1 3 4 |2,6"), [[1, 4, 5], [1, 3, 4], [2, 6]]);
  assert.deepEqual(parseLists("1, 2 | "), [[1, 2], []]);
  assert.throws(() => parseLists("1, 2, 3"), /2 to 4 lists/);
  assert.throws(() => parseLists("3, 1 | 2"), /List 1 must be sorted/);
  assert.throws(() => parseLists("1 | 2 | 3 | 4 | 5"), /2 to 4 lists/);
  assert.throws(() => parseLists("1, x | 2"), /whole numbers/);
});

test("narration and code lines are valid", () => {
  for (const lists of [[[1, 4, 5], [1, 3, 4], [2, 6]], [[], []], [[], [7]], [[1, 1], [1, 1]]]) {
    checkNarration(mergeKSteps(lists).steps, CODE);
  }
});
