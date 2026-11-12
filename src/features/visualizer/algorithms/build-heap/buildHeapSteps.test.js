import test from "node:test";
import assert from "node:assert/strict";

import { KINDS, buildHeapCode, buildHeapSteps, maxBuildSwaps } from "./buildHeapSteps.js";
import { isHeap } from "../binary-heap/heapSteps.js";
import { checkNarration } from "../stepChecks.js";

const last = (...args) => buildHeapSteps(...args).steps.at(-1);
const sorted = (xs) => xs.slice().sort((x, y) => x - y);

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

test("heapify [4, 10, 3, 5, 1] into a max-heap", () => {
  const end = last([4, 10, 3, 5, 1], "max");
  assert.deepEqual(end.array, [10, 5, 3, 4, 1]);
  assert.equal(end.swaps, 2);
});

test("heapify [9, 4, 7, 1, 8, 2] into a min-heap", () => {
  const end = last([9, 4, 7, 1, 8, 2], "min");
  assert.ok(isHeap(end.array, "min"));
  assert.deepEqual(end.array, [1, 4, 2, 9, 8, 7]);
});

test("parents are sifted from the last parent back to the root", () => {
  const { steps } = buildHeapSteps([1, 2, 3, 4, 5, 6, 7], "max");
  const order = steps.filter((s) => s.message.startsWith("siftDown")).map((s) => s.current);
  assert.deepEqual(order, [2, 1, 0]);
});

test("an array that is already a heap needs no swaps", () => {
  const end = last([9, 7, 8, 1, 2, 3], "max");
  assert.equal(end.swaps, 0);
  assert.deepEqual(end.array, [9, 7, 8, 1, 2, 3]);
});

test("one value is already a heap", () => {
  const { steps } = buildHeapSteps([5], "min");
  assert.equal(steps.length, 1);
  assert.deepEqual(steps[0].array, [5]);
});

test("random arrays always end as a valid heap with the same values, within the O(n) swap bound", () => {
  const rand = rng(5);
  for (let run = 0; run < 200; run += 1) {
    const values = Array.from({ length: 1 + Math.floor(rand() * 10) }, () => Math.floor(rand() * 100));
    for (const kind of Object.keys(KINDS)) {
      const end = last(values, kind);
      assert.ok(isHeap(end.array, kind), `${kind} ${values}`);
      assert.deepEqual(sorted(end.array), sorted(values));
      assert.ok(end.swaps <= maxBuildSwaps(values.length), `${kind} ${values}: ${end.swaps} swaps`);
    }
  }
});

test("every kind has narration and valid code lines", () => {
  for (const kind of Object.keys(KINDS)) {
    for (const values of [[7], [4, 10, 3, 5, 1], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [5, 5, 5]]) {
      checkNarration(buildHeapSteps(values, kind).steps, buildHeapCode(kind));
    }
  }
});
